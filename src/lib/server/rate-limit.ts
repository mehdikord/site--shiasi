import "server-only";

type Bucket = { count: number; resetAt: number };

const store: Map<string, Bucket> = ((globalThis as { __rateLimit?: Map<string, Bucket> }).__rateLimit ??= new Map());
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [k, b] of store) if (b.resetAt <= now) store.delete(k);
}

export type RateLimitResult = { ok: boolean; remaining: number; retryAfter: number };

/**
 * Fixed-window rate limiter (per process). The app runs as a single Node
 * process behind Nginx, so an in-memory store is sufficient and fast.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);
  const b = store.get(key);
  if (!b || b.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  b.count += 1;
  const ok = b.count <= limit;
  return { ok, remaining: Math.max(0, limit - b.count), retryAfter: ok ? 0 : Math.ceil((b.resetAt - now) / 1000) };
}

export function resetRateLimit(key: string) {
  store.delete(key);
}
