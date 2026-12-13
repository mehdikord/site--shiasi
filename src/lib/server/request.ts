import "server-only";
import { headers } from "next/headers";
import { env } from "./env";

const IP_RE = /^[0-9a-fA-F:.]{3,45}$/;

function pickIp(h: Headers): string | null {
  // Behind Nginx the real client IP arrives in X-Real-IP / the first X-Forwarded-For hop.
  const candidates = [h.get("x-real-ip"), h.get("x-forwarded-for")?.split(",")[0], h.get("cf-connecting-ip")];
  for (const c of candidates) {
    const v = c?.trim();
    if (v && IP_RE.test(v)) return v;
  }
  return null;
}

export function clientIpFrom(h: Headers): string {
  return pickIp(h) ?? "0.0.0.0";
}

export async function getClientIp(): Promise<string> {
  return clientIpFrom(await headers());
}

export async function getUserAgent(): Promise<string | null> {
  const ua = (await headers()).get("user-agent");
  return ua ? ua.slice(0, 500) : null;
}

/**
 * CSRF guard for Route Handlers (Server Actions already verify Origin).
 * Accepts only same-origin requests (Origin, or Referer as a fallback).
 */
export function isSameOrigin(request: Request): boolean {
  const allowed = new Set<string>([new URL(env().APP_URL).origin]);
  const reqUrl = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) allowed.add(`${request.headers.get("x-forwarded-proto") ?? reqUrl.protocol.replace(":", "")}://${host}`);

  const origin = request.headers.get("origin");
  if (origin) return allowed.has(origin);
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
}
