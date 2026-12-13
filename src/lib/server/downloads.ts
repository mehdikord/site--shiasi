import "server-only";
import { UserFacingError } from "./action";
import { hashToken, randomToken } from "./crypto";
import { db } from "./db";
import { readSettingsUncached } from "./settings";

/**
 * Paid lesson videos are delivered only through download tokens that are:
 * - random (256-bit) and stored only as an HMAC hash;
 * - bound to one user and one lesson;
 * - short-lived (TTL from admin settings, default 4h);
 * - limited to a few client IPs (download managers may switch connections);
 * - re-validated on every request against the user's enrollment, so revoking
 *   an enrollment or deactivating the user kills existing links immediately.
 */

export async function hasCourseAccess(userId: bigint, courseId: bigint): Promise<boolean> {
  const now = new Date();
  const e = await db.enrollment.findFirst({
    where: { userId, courseId, revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }], user: { isActive: true } },
    select: { id: true },
  });
  return !!e;
}

export async function issueDownloadToken(input: { userId: bigint; lessonId: bigint; ip: string; userAgent: string | null }) {
  const lesson = await db.courseLesson.findUnique({
    where: { id: input.lessonId },
    select: { id: true, video: { select: { status: true } }, chapter: { select: { courseId: true } } },
  });
  if (!lesson || lesson.video?.status !== "ready") throw new UserFacingError("ویدیوی این جلسه در دسترس نیست.");
  if (!(await hasCourseAccess(input.userId, lesson.chapter.courseId))) throw new UserFacingError("برای دانلود این جلسه ابتدا دوره را خریداری کنید.");

  const recent = await db.downloadToken.count({ where: { userId: input.userId, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
  if (recent >= 60) throw new UserFacingError("تعداد درخواست‌های دانلود بیش از حد مجاز است. کمی بعد تلاش کنید.");

  const { downloads } = await readSettingsUncached();
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + downloads.linkTtlHours * 3600_000);
  await db.downloadToken.create({
    data: {
      tokenHash: hashToken(token),
      userId: input.userId,
      lessonId: lesson.id,
      expiresAt,
      ipAddress: input.ip.slice(0, 45),
      userAgent: input.userAgent?.slice(0, 500) ?? null,
      usedIps: [input.ip],
    },
  });
  return { url: `/dl/${token}`, expiresAt };
}

export type ResolvedDownload =
  | { ok: true; storageKey: string; mimeType: string; fileName: string; size: number; expiresAt: Date; mode: "proxy" | "redirect" }
  | { ok: false; status: number; reason: string };

export async function resolveDownload(token: string, ip: string, opts: { count: boolean; sessionUserId?: number | null }): Promise<ResolvedDownload> {
  if (!/^[A-Za-z0-9_-]{30,64}$/.test(token)) return { ok: false, status: 404, reason: "لینک دانلود نامعتبر است." };
  const row = await db.downloadToken.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      lesson: {
        select: {
          title: true,
          sortOrder: true,
          video: { select: { storageKey: true, mimeType: true, size: true, status: true, originalName: true } },
          chapter: { select: { courseId: true, sortOrder: true, course: { select: { slug: true } } } },
        },
      },
    },
  });
  if (!row || row.revokedAt) return { ok: false, status: 404, reason: "لینک دانلود نامعتبر است." };
  if (row.expiresAt.getTime() < Date.now()) return { ok: false, status: 410, reason: "مهلت این لینک دانلود به پایان رسیده است. از صفحه‌ی دوره لینک جدید بگیرید." };
  // When the browser carries a site session of a different user, refuse (link sharing).
  if (opts.sessionUserId && BigInt(opts.sessionUserId) !== row.userId) return { ok: false, status: 403, reason: "این لینک متعلق به حساب کاربری دیگری است." };
  const video = row.lesson.video;
  if (!video || video.status !== "ready") return { ok: false, status: 404, reason: "فایل در دسترس نیست." };
  if (!(await hasCourseAccess(row.userId, row.lesson.chapter.courseId))) return { ok: false, status: 403, reason: "دسترسی شما به این دوره فعال نیست." };

  const { downloads } = await readSettingsUncached();
  const used = Array.isArray(row.usedIps) ? (row.usedIps as string[]) : [];
  const newIp = !used.includes(ip);
  if (newIp) {
    if (used.length >= downloads.maxIpsPerLink) return { ok: false, status: 403, reason: "این لینک از دستگاه‌های زیادی استفاده شده و مسدود است. لینک جدید بگیرید." };
    used.push(ip);
  }
  if (opts.count || newIp) {
    await db.downloadToken.update({
      where: { id: row.id },
      data: { usedIps: used, ...(opts.count ? { useCount: { increment: 1 }, lastUsedAt: new Date() } : {}) },
    });
  }

  const ext = video.originalName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
  const fileName = `${row.lesson.chapter.course.slug}-${row.lesson.chapter.sortOrder + 1}-${row.lesson.sortOrder + 1}.${ext}`;
  return { ok: true, storageKey: video.storageKey, mimeType: video.mimeType, fileName, size: Number(video.size), expiresAt: row.expiresAt, mode: downloads.deliveryMode };
}

/** Housekeeping: drop expired tokens (called opportunistically). */
let lastPurge = 0;
export async function purgeExpiredTokens() {
  if (Date.now() - lastPurge < 3600_000) return;
  lastPurge = Date.now();
  await db.downloadToken.deleteMany({ where: { expiresAt: { lt: new Date(Date.now() - 7 * 24 * 3600_000) } } });
}
