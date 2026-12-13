import { db } from "@/lib/server/db";
import { contentDisposition, getObject } from "@/lib/server/storage";
import { adminRoute, idParam, json } from "@/lib/server/route";

/** Admin-only preview stream of a course video (supports Range for seeking). */
export const GET = adminRoute("course-video-stream", async (request, _admin, { params }: RouteContext<"/api/admins/course-videos/[id]/stream">) => {
  const video = await db.courseVideo.findUnique({ where: { id: idParam((await params).id) } });
  if (!video || video.status !== "ready") return json({ error: "ویدیو پیدا نشد." }, 404);

  const range = request.headers.get("range") ?? undefined;
  if (range && !/^bytes=\d*-\d*$/.test(range)) return new Response(null, { status: 416 });
  try {
    const obj = await getObject(video.storageKey, range);
    const headers = new Headers({
      "Content-Type": video.mimeType,
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Disposition": contentDisposition("inline", video.originalName),
    });
    if (obj.ContentLength != null) headers.set("Content-Length", String(obj.ContentLength));
    if (obj.ContentRange) headers.set("Content-Range", obj.ContentRange);
    return new Response(obj.Body?.transformToWebStream() as ReadableStream, { status: obj.ContentRange ? 206 : 200, headers });
  } catch (e) {
    if ((e as { name?: string }).name === "InvalidRange") return new Response(null, { status: 416 });
    throw e;
  }
}, { limit: 2000 });
