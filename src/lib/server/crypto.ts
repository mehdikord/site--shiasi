import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "./env";

function appKey(): Buffer {
  const raw = env().APP_KEY;
  return raw.startsWith("base64:") ? Buffer.from(raw.slice(7), "base64") : Buffer.from(raw, "utf8");
}

/** Cryptographically secure, URL-safe random token. */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** Keyed hash (HMAC-SHA256, hex) used to store tokens — raw tokens never hit the database. */
export function hashToken(token: string): string {
  return createHmac("sha256", appKey()).update(token).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
