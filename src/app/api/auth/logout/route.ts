import { NextRequest, NextResponse } from "next/server";
import { authClient } from "@/lib/supabase/server";
import { validOrigin } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!validOrigin(req))
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const client = await authClient();
  await client.auth.signOut();
  return NextResponse.json({ ok: true });
}
