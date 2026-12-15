import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authClient, isConfigured, serviceClient } from "@/lib/supabase/server";
import { validOrigin, requestHash, noStore } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!validOrigin(req))
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  if (!isConfigured())
    return NextResponse.json(
      {
        error:
          "Admin authentication is not configured. Connect Supabase and create an authorized admin account.",
      },
      { status: 503 },
    );
  let raw;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = z
    .object({ email: z.email(), password: z.string().min(8).max(200) })
    .safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Enter a valid email and password of at least eight characters.",
      },
      { status: 422 },
    );
  const db = serviceClient();
  const { error: rateError } = await db.rpc("check_request_limit", {
    p_key: "login:" + requestHash(req),
    p_limit: 10,
    p_seconds: 3600,
  });
  if (rateError)
    return NextResponse.json(
      { error: "Sign-in is temporarily unavailable. Try again later." },
      { status: 429 },
    );
  const client = await authClient();
  const { data, error } = await client.auth.signInWithPassword(parsed.data);
  if (error || !data.user)
    return NextResponse.json(
      { error: "Sign-in failed. Check your credentials." },
      { status: 401, headers: noStore },
    );
  const { data: admin } = await db
    .from("admin_members")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await client.auth.signOut();
    return NextResponse.json(
      { error: "This account does not have admin access." },
      { status: 403, headers: noStore },
    );
  }
  return NextResponse.json({ ok: true }, { headers: noStore });
}
