import "server-only";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
export function validOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  return (
    !!origin &&
    origin ===
      (process.env.NEXT_PUBLIC_SITE_URL ||
        `${req.nextUrl.protocol}//${req.headers.get("host")}`)
  );
}
export function requestHash(req: NextRequest) {
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : req.headers.get("x-real-ip") || "local-development";
  return createHash("sha256")
    .update(`${process.env.RATE_LIMIT_SALT || "development"}:${ip}`)
    .digest("hex");
}
export const noStore = { "Cache-Control": "private, no-store" };
