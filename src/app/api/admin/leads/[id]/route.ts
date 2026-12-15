import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import { leadUpdateSchema } from "@/lib/validation";
import { validOrigin, noStore } from "@/lib/security";
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!validOrigin(req))
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  if (!(await getAdmin()))
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: noStore },
    );
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return NextResponse.json({ error: "Invalid lead." }, { status: 400 });
  let raw;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = leadUpdateSchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid status or notes." },
      { status: 422 },
    );
  const { data, error } = await serviceClient()
    .from("leads")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return NextResponse.json(
      { error: "Could not update lead." },
      { status: 500 },
    );
  return NextResponse.json({ ok: true }, { headers: noStore });
}
