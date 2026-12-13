import "server-only";
import { fileTypeFromBuffer } from "file-type";
import { COURSE_VIDEO_EXTENSIONS, COURSE_VIDEO_MAX_BYTES, courseVideoExt, partSizeFor } from "@/lib/course-video";
import { UserFacingError } from "./action";
import { randomToken } from "./crypto";
import { db } from "./db";
import {
  abortMultipart,
  completeMultipart,
  createMultipart,
  deleteObject,
  getObject,
  headObject,
  listAllParts,
  presignPart,
  PRIVATE_PREFIX,
} from "./storage";

/**
 * Paid course videos live under `private/` in the (private) bucket. They are
 * never exposed by the public media route: admins upload them directly to the
 * bucket through short-lived presigned part URLs, and buyers receive them only
 * through expiring, user-bound download tokens.
 */

const STALE_UPLOAD_MS = 7 * 24 * 3600 * 1000;

function fingerprintOf(courseId: bigint, lessonId: bigint, name: string, size: number, lastModified: number) {
  return `${courseId}|${lessonId}|${size}|${lastModified}|${name}`.slice(0, 255);
}

async function lessonOfCourse(courseId: bigint, lessonId: bigint) {
  const lesson = await db.courseLesson.findFirst({ where: { id: lessonId, chapter: { courseId } }, select: { id: true, videoId: true } });
  if (!lesson) throw new UserFacingError("درس مورد نظر پیدا نشد.");
  return lesson;
}

export async function initVideoUpload(input: {
  courseId: bigint;
  lessonId: bigint;
  name: string;
  size: number;
  lastModified: number;
  adminId: number;
}) {
  const { courseId, lessonId, size } = input;
  const name = input.name.replace(/[\u0000-\u001f]/g, "").slice(0, 255) || "video";
  const ext = courseVideoExt(name);
  if (!ext) throw new UserFacingError("فرمت ویدیو پشتیبانی نمی‌شود. (mp4، mov، m4v، webm، mkv)");
  if (!Number.isSafeInteger(size) || size <= 0) throw new UserFacingError("حجم فایل نامعتبر است.");
  if (size > COURSE_VIDEO_MAX_BYTES) throw new UserFacingError("حجم ویدیو بیش از ۲۰ گیگابایت است.");
  await lessonOfCourse(courseId, lessonId);

  void cleanupStaleUploads().catch(() => {});

  const fingerprint = fingerprintOf(courseId, lessonId, name, size, input.lastModified);
  const existing = await db.courseVideo.findFirst({
    where: { courseId, fingerprint, status: "uploading", uploadId: { not: null } },
    orderBy: { id: "desc" },
  });
  if (existing?.uploadId) {
    try {
      const parts = await listAllParts(existing.storageKey, existing.uploadId);
      return {
        videoId: Number(existing.id),
        partSize: existing.partSize,
        uploaded: parts.filter((p) => p.PartNumber && p.Size).map((p) => ({ partNumber: p.PartNumber!, size: Number(p.Size) })),
        resumed: true,
      };
    } catch {
      // The multipart upload expired or was aborted on the storage side: start over.
      await db.courseVideo.delete({ where: { id: existing.id } }).catch(() => {});
    }
  }

  const storageKey = `${PRIVATE_PREFIX}courses/${courseId}/videos/${randomToken(18)}.${ext}`;
  const contentType = COURSE_VIDEO_EXTENSIONS[ext];
  const uploadId = await createMultipart(storageKey, contentType);
  const partSize = partSizeFor(size);
  const video = await db.courseVideo.create({
    data: {
      courseId,
      storageKey,
      originalName: name,
      mimeType: contentType,
      size: BigInt(size),
      status: "uploading",
      uploadId,
      partSize,
      fingerprint,
      uploadedBy: BigInt(input.adminId),
    },
  });
  return { videoId: Number(video.id), partSize, uploaded: [] as { partNumber: number; size: number }[], resumed: false };
}

async function uploadingVideo(videoId: bigint) {
  const video = await db.courseVideo.findUnique({ where: { id: videoId } });
  if (!video || video.status !== "uploading" || !video.uploadId) throw new UserFacingError("این آپلود دیگر معتبر نیست. دوباره شروع کنید.");
  return video as typeof video & { uploadId: string };
}

export async function signVideoParts(videoId: bigint, partNumbers: number[]) {
  const video = await uploadingVideo(videoId);
  const total = Math.ceil(Number(video.size) / video.partSize);
  const unique = [...new Set(partNumbers)].filter((n) => Number.isInteger(n) && n >= 1 && n <= total).slice(0, 50);
  const urls: Record<number, string> = {};
  await Promise.all(unique.map(async (n) => (urls[n] = await presignPart(video.storageKey, video.uploadId, n, 3600))));
  return { urls, expiresIn: 3600 };
}

export async function completeVideoUpload(videoId: bigint, lessonId: bigint, durationSeconds: number | null) {
  const video = await uploadingVideo(videoId);
  const lesson = await lessonOfCourse(video.courseId, lessonId);
  const size = Number(video.size);
  const total = Math.ceil(size / video.partSize);

  const parts = await listAllParts(video.storageKey, video.uploadId);
  const have = new Map(parts.map((p) => [p.PartNumber!, Number(p.Size ?? 0)]));
  for (let n = 1; n <= total; n++) {
    const expected = n < total ? video.partSize : size - video.partSize * (total - 1);
    if (have.get(n) !== expected) throw new UserFacingError("بخشی از فایل ناقص آپلود شده است. آپلود را ادامه دهید.");
  }
  await completeMultipart(video.storageKey, video.uploadId, parts);

  const head = await headObject(video.storageKey);
  if (Number(head.ContentLength ?? 0) !== size) {
    await failVideo(video.id, video.storageKey);
    throw new UserFacingError("حجم فایل نهایی با فایل ارسالی یکسان نیست. دوباره آپلود کنید.");
  }

  // Verify the real content type from the file's magic bytes.
  const sniff = await getObject(video.storageKey, "bytes=0-4199");
  const head4k = Buffer.from((await sniff.Body?.transformToByteArray()) ?? []);
  const detected = await fileTypeFromBuffer(head4k);
  if (!detected || (!detected.mime.startsWith("video/") && detected.mime !== "application/mp4")) {
    await failVideo(video.id, video.storageKey);
    throw new UserFacingError("محتوای فایل ویدیوی معتبری نیست.");
  }

  const duration = durationSeconds && durationSeconds > 0 && durationSeconds < 86400 * 2 ? Math.round(durationSeconds) : null;
  const previousId = lesson.videoId;

  await db.$transaction(async (tx) => {
    if (previousId) await tx.courseLesson.update({ where: { id: lesson.id }, data: { videoId: null } });
    await tx.courseVideo.update({
      where: { id: video.id },
      data: { status: "ready", uploadId: null, fingerprint: null, completedAt: new Date(), durationSeconds: duration },
    });
    await tx.courseLesson.update({
      where: { id: lesson.id },
      data: { videoId: video.id, ...(duration ? { durationSeconds: duration } : {}) },
    });
  });
  if (previousId && previousId !== video.id) await deleteCourseVideo(previousId).catch((e) => console.error("[course-video] cleanup", e));

  return {
    id: Number(video.id),
    status: "ready" as const,
    originalName: video.originalName,
    size,
    durationSeconds: duration,
  };
}

async function failVideo(id: bigint, key: string) {
  await deleteObject(key).catch(() => {});
  await db.courseVideo.update({ where: { id }, data: { status: "failed", uploadId: null } }).catch(() => {});
}

/** Removes a video row and its stored object (or pending multipart upload). */
export async function deleteCourseVideo(videoId: bigint) {
  const video = await db.courseVideo.findUnique({ where: { id: videoId } });
  if (!video) return;
  if (video.uploadId) await abortMultipart(video.storageKey, video.uploadId);
  await deleteObject(video.storageKey).catch(() => {});
  await db.courseLesson.updateMany({ where: { videoId: video.id }, data: { videoId: null } });
  await db.courseVideo.delete({ where: { id: video.id } }).catch(() => {});
}

export async function deleteCourseVideos(where: { courseId?: bigint; lessonIds?: bigint[] }) {
  const videos = await db.courseVideo.findMany({
    where: where.courseId ? { courseId: where.courseId } : { lesson: { id: { in: where.lessonIds ?? [] } } },
    select: { id: true },
  });
  for (const v of videos) await deleteCourseVideo(v.id);
}

let lastCleanup = 0;
/** Aborts abandoned multipart uploads (older than 7 days) and failed rows. */
export async function cleanupStaleUploads() {
  if (Date.now() - lastCleanup < 3600_000) return;
  lastCleanup = Date.now();
  const stale = await db.courseVideo.findMany({
    where: { OR: [{ status: "uploading", updatedAt: { lt: new Date(Date.now() - STALE_UPLOAD_MS) } }, { status: "failed" }], lesson: null },
    select: { id: true },
    take: 100,
  });
  for (const v of stale) await deleteCourseVideo(v.id);
}

export async function touchUpload(videoId: bigint) {
  await db.courseVideo.update({ where: { id: videoId }, data: { updatedAt: new Date() } }).catch(() => {});
}
