import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
// Email-only limits are per process, so their fallback salt has the same lifetime.
const emailLimitSalt = randomBytes(32).toString("hex");
export function requestOrigin(req: NextRequest) {
  // Next.js can normalize its internal URL; Host preserves the visitor's domain.
  return new URL(
    `${req.nextUrl.protocol}//${req.headers.get("host") || req.nextUrl.host}`,
  ).origin;
}
export function validOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  try {
    return !!origin && origin === requestOrigin(req);
  } catch {
    return false;
  }
}
export function requestHash(req: NextRequest) {
  const ip = process.env.VERCEL
    ? (
        req.headers.get("x-vercel-forwarded-for") ||
        req.headers.get("x-forwarded-for")
      )
        ?.split(",")[0]
        ?.trim() || "unknown"
    : req.headers.get("x-real-ip") || "local-development";
  return createHash("sha256")
    .update(`${process.env.RATE_LIMIT_SALT || emailLimitSalt}:${ip}`)
    .digest("hex");
}
export const noStore = { "Cache-Control": "private, no-store" };
