import "server-only";
import { UserFacingError } from "./action";
import { getAdmin, type AdminIdentity } from "./admin-auth";
import { rateLimit } from "./rate-limit";
import { isSameOrigin } from "./request";

const BASE_HEADERS = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: BASE_HEADERS });

/**
 * Guards an admin JSON Route Handler: same-origin check (CSRF) for unsafe
 * methods, admin session, per-admin rate limit and uniform error mapping.
 */
export function adminRoute<C>(
  name: string,
  handler: (request: Request, admin: AdminIdentity, ctx: C) => Promise<Response>,
  opts: { limit?: number; windowMs?: number } = {}
) {
  return async (request: Request, ctx: C): Promise<Response> => {
    if (request.method !== "GET" && request.method !== "HEAD" && !isSameOrigin(request)) return json({ error: "درخواست نامعتبر است." }, 403);
    const admin = await getAdmin();
    if (!admin) return json({ error: "نشست شما منقضی شده است. دوباره وارد شوید." }, 401);
    const rl = rateLimit(`${name}:${admin.id}`, opts.limit ?? 600, opts.windowMs ?? 60_000);
    if (!rl.ok) return json({ error: "تعداد درخواست‌ها بیش از حد مجاز است. کمی صبر کنید." }, 429);
    try {
      return await handler(request, admin, ctx);
    } catch (e) {
      if (e instanceof UserFacingError) return json({ error: e.message }, 422);
      console.error(`[${name}]`, e);
      return json({ error: "خطای غیرمنتظره‌ای رخ داد. دوباره تلاش کنید." }, 500);
    }
  };
}

/** Reads a small JSON body safely (size-capped). */
export async function readJson(request: Request, maxBytes = 32_000): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > maxBytes) throw new UserFacingError("درخواست بیش از حد بزرگ است.");
  try {
    const v = JSON.parse(text);
    if (v && typeof v === "object" && !Array.isArray(v)) return v as Record<string, unknown>;
  } catch {}
  throw new UserFacingError("درخواست نامعتبر است.");
}

export function idParam(raw: string | undefined): bigint {
  if (!raw || !/^\d{1,18}$/.test(raw) || raw === "0") throw new UserFacingError("شناسه نامعتبر است.");
  return BigInt(raw);
}
