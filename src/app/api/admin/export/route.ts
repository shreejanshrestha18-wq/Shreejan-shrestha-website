import { NextRequest, NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import { leadStatuses } from "@/types";
import { noStore } from "@/lib/security";
function cell(value: unknown) {
  let s =
    typeof value === "object" ? JSON.stringify(value) : String(value ?? "");
  if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
export async function GET(req: NextRequest) {
  if (!(await getAdmin()))
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: noStore },
    );
  const params = req.nextUrl.searchParams;
  let query = serviceClient()
    .from("leads")
    .select(
      "id,created_at,type,name,email,phone,status,notes,payload,notification_status",
    )
    .order("created_at", { ascending: false });
  const status = params.get("status");
  const type = params.get("type");
  const q = params
    .get("q")
    ?.replace(/[^a-zA-Z0-9@ ._-]/g, "")
    .slice(0, 100);
  if (status && leadStatuses.includes(status as (typeof leadStatuses)[number]))
    query = query.eq("status", status);
  if (type && ["consultation", "contact"].includes(type))
    query = query.eq("type", type);
  if (q) query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%`);
  const rows: Record<string, unknown>[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await query.range(offset, offset + 999);
    if (error)
      return NextResponse.json({ error: "Export failed." }, { status: 500 });
    rows.push(...data);
    if (data.length < 1000) break;
  }
  const keys = [
    "id",
    "created_at",
    "type",
    "name",
    "email",
    "phone",
    "status",
    "notes",
    "payload",
    "notification_status",
  ];
  const csv =
    "\uFEFF" +
    [
      keys.map(cell).join(","),
      ...rows.map((r) => keys.map((k) => cell(r[k])).join(",")),
    ].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      ...noStore,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="coaching-leads.csv"',
    },
  });
}
