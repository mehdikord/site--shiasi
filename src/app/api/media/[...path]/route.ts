import { db } from "@/lib/server/db";
import { contentDisposition, getObject, PUBLIC_PREFIX } from "@/lib/server/storage";

const SAFE_SEGMENT = /^[a-z0-9][a-z0-9._-]*$/i;

async function serve(request: Request, ctx: RouteContext<"/api/media/[...path]">, headOnly: boolean) {
  const { path: segments } = await ctx.params;
  if (!segments.length || segments.length > 12 || !segments.every((s) => SAFE_SEGMENT.test(s) && s !== ".." )) {
    return new Response("Not found", { status: 404 });
  }
  const path = segments.join("/");

  const media = await db.media.findUnique({
    where: { path },
    select: { storageKey: true, mimeType: true, originalName: true, kind: true },
  });
  // Only registered public media are served — never private course files.
  if (!media || !media.storageKey.startsWith(PUBLIC_PREFIX)) return new Response("Not found", { status: 404 });

  const range = request.headers.get("range") ?? undefined;
  const ifNoneMatch = request.headers.get("if-none-match") ?? undefined;

  let obj;
  try {
    obj = await getObject(media.storageKey, range, ifNoneMatch);
  } catch (e) {
    const status = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 304) return new Response(null, { status: 304, headers: { ETag: ifNoneMatch ?? "" } });
    if (status === 416) return new Response("Range Not Satisfiable", { status: 416 });
    if (status === 404) return new Response("Not found", { status: 404 });
    console.error("[media] storage error", e);
    return new Response("Storage unavailable", { status: 502 });
  }

  const headers = new Headers({
    "Content-Type": media.mimeType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-site",
  });
  if (obj.ContentLength !== undefined) headers.set("Content-Length", String(obj.ContentLength));
  if (obj.ContentRange) headers.set("Content-Range", obj.ContentRange);
  if (obj.ETag) headers.set("ETag", obj.ETag);
  if (obj.LastModified) headers.set("Last-Modified", obj.LastModified.toUTCString());
  if (media.kind === "document") headers.set("Content-Disposition", contentDisposition("inline", media.originalName));
  else headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");

  const status = obj.ContentRange ? 206 : 200;
  if (headOnly || !obj.Body) {
    obj.Body?.transformToWebStream().cancel().catch(() => {});
    return new Response(null, { status, headers });
  }
  return new Response(obj.Body.transformToWebStream(), { status, headers });
}

export function GET(request: Request, ctx: RouteContext<"/api/media/[...path]">) {
  return serve(request, ctx, false);
}

export function HEAD(request: Request, ctx: RouteContext<"/api/media/[...path]">) {
  return serve(request, ctx, true);
}
