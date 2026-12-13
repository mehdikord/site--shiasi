import { getAdmin } from "@/lib/server/admin-auth";
import { UserFacingError } from "@/lib/server/action";
import { uploadMedia } from "@/lib/server/media-service";
import { rateLimit } from "@/lib/server/rate-limit";
import { isSameOrigin } from "@/lib/server/request";

export const maxDuration = 900;

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

/**
 * Raw-body upload (the file is the request body) so large files stream
 * straight to object storage without being buffered in memory.
 *   POST /api/admins/media/upload?folderId=12&name=<encoded>&duration=34
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "درخواست نامعتبر است." }, 403);
  const admin = await getAdmin();
  if (!admin) return json({ error: "نشست شما منقضی شده است. دوباره وارد شوید." }, 401);

  const limit = rateLimit(`media-upload:${admin.id}`, 120, 60_000);
  if (!limit.ok) return json({ error: "تعداد آپلودها بیش از حد مجاز است. کمی صبر کنید." }, 429);

  const url = new URL(request.url);
  const name = (url.searchParams.get("name") ?? "file").slice(0, 255);
  const folderRaw = url.searchParams.get("folderId");
  const folderId = folderRaw && /^\d{1,18}$/.test(folderRaw) ? BigInt(folderRaw) : null;
  const durationRaw = Number(url.searchParams.get("duration"));
  const durationSeconds = Number.isFinite(durationRaw) && durationRaw > 0 && durationRaw < 86400 ? Math.round(durationRaw) : null;
  const declaredSize = Number(request.headers.get("content-length") ?? 0);

  if (!request.body) return json({ error: "فایلی ارسال نشده است." }, 400);

  try {
    const item = await uploadMedia({ body: request.body, declaredSize, originalName: name, folderId, durationSeconds, adminId: admin.id });
    return json({ item });
  } catch (e) {
    if (e instanceof UserFacingError) return json({ error: e.message }, 422);
    console.error("[media-upload]", e);
    return json({ error: "آپلود فایل با خطا مواجه شد. دوباره تلاش کنید." }, 500);
  }
}
