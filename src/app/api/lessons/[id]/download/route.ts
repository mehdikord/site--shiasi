import { UserFacingError } from "@/lib/server/action";
import { issueDownloadToken } from "@/lib/server/downloads";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIpFrom, isSameOrigin } from "@/lib/server/request";
import { idParam, json } from "@/lib/server/route";
import { getCurrentUser } from "@/lib/server/user-auth";

/**
 * Issues a personal, expiring download link for a lesson the signed-in user
 * has purchased. Used by the (upcoming) user dashboard's download buttons.
 */
export async function POST(request: Request, { params }: RouteContext<"/api/lessons/[id]/download">) {
  if (!isSameOrigin(request)) return json({ error: "درخواست نامعتبر است." }, 403);
  const user = await getCurrentUser();
  if (!user) return json({ error: "برای دانلود ابتدا وارد حساب کاربری شوید." }, 401);
  if (!rateLimit(`dl-issue:${user.id}`, 30, 60_000).ok) return json({ error: "درخواست‌ها بیش از حد مجاز است." }, 429);
  try {
    const lessonId = idParam((await params).id);
    const { url, expiresAt } = await issueDownloadToken({
      userId: BigInt(user.id),
      lessonId,
      ip: clientIpFrom(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return json({ url, expiresAt: expiresAt.toISOString() });
  } catch (e) {
    if (e instanceof UserFacingError) return json({ error: e.message }, 403);
    console.error("[dl-issue]", e);
    return json({ error: "خطای غیرمنتظره‌ای رخ داد." }, 500);
  }
}
