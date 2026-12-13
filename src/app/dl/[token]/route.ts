import { getCurrentUser } from "@/lib/server/user-auth";
import { purgeExpiredTokens, resolveDownload } from "@/lib/server/downloads";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIpFrom } from "@/lib/server/request";
import { contentDisposition, getObject, presignGet } from "@/lib/server/storage";

const SECURITY_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; sandbox",
};

function fail(status: number, message: string) {
  const html = `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="robots" content="noindex"><title>دانلود</title><body style="font-family:Tahoma,sans-serif;display:grid;place-items:center;min-height:90vh;color:#22332f"><p>${message}</p></body></html>`;
  return new Response(html, { status, headers: { ...SECURITY_HEADERS, "Content-Type": "text/html; charset=utf-8" } });
}

/** Secure, expiring, user-bound delivery of paid lesson videos. */
async function handle(request: Request, { params }: RouteContext<"/dl/[token]">, head: boolean) {
  const ip = clientIpFrom(request.headers);
  if (!rateLimit(`dl:${ip}`, 300, 60_000).ok) return fail(429, "درخواست‌ها بیش از حد مجاز است. کمی بعد تلاش کنید.");
  const { token } = await params;
  const user = await getCurrentUser().catch(() => null);

  const range = request.headers.get("range") ?? undefined;
  if (range && !/^bytes=\d*-\d*$/.test(range)) return new Response(null, { status: 416, headers: SECURITY_HEADERS });
  // Count a "download" only for the initial request, not every resumed range.
  const count = !head && (!range || /^bytes=0-/.test(range));
  const res = await resolveDownload(token, ip, { count, sessionUserId: user?.id ?? null });
  void purgeExpiredTokens().catch(() => {});
  if (!res.ok) return fail(res.status, res.reason);

  if (res.mode === "redirect") {
    const ttl = Math.max(60, Math.min(600, Math.floor((res.expiresAt.getTime() - Date.now()) / 1000)));
    const url = await presignGet(res.storageKey, ttl, res.fileName);
    return new Response(null, { status: 302, headers: { ...SECURITY_HEADERS, Location: url } });
  }

  try {
    const obj = await getObject(res.storageKey, range);
    const headers = new Headers({
      ...SECURITY_HEADERS,
      "Content-Type": res.mimeType,
      "Accept-Ranges": "bytes",
      "Content-Disposition": contentDisposition("attachment", res.fileName),
    });
    if (obj.ContentLength != null) headers.set("Content-Length", String(obj.ContentLength));
    if (obj.ContentRange) headers.set("Content-Range", obj.ContentRange);
    if (head) {
      obj.Body?.transformToWebStream().cancel().catch(() => {});
      return new Response(null, { status: obj.ContentRange ? 206 : 200, headers });
    }
    return new Response(obj.Body?.transformToWebStream() as ReadableStream, { status: obj.ContentRange ? 206 : 200, headers });
  } catch (e) {
    if ((e as { name?: string }).name === "InvalidRange") return new Response(null, { status: 416, headers: { ...SECURITY_HEADERS, "Content-Range": `bytes */${res.size}` } });
    console.error("[dl]", e);
    return fail(502, "دریافت فایل با خطا مواجه شد. دوباره تلاش کنید.");
  }
}

export const GET = (req: Request, ctx: RouteContext<"/dl/[token]">) => handle(req, ctx, false);
export const HEAD = (req: Request, ctx: RouteContext<"/dl/[token]">) => handle(req, ctx, true);
