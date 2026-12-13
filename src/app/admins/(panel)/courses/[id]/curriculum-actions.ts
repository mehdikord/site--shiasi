"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { deleteCourseVideo, deleteCourseVideos } from "@/lib/server/course-video-service";
import { db } from "@/lib/server/db";
import { optionalText, text } from "@/lib/validation";

const chapterSchema = z.object({
  courseId: z.number().int().positive(),
  id: z.number().int().positive().optional(),
  title: text(255, "عنوان فصل"),
  description: optionalText(2000),
});

export async function saveChapterAction(input: z.input<typeof chapterSchema>): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = chapterSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { courseId, id, title, description } = parsed.data;
    const cid = BigInt(courseId);
    if (id) {
      await db.courseChapter.update({ where: { id: BigInt(id), courseId: cid }, data: { title, description } });
    } else {
      await db.course.findUniqueOrThrow({ where: { id: cid }, select: { id: true } });
      const last = await db.courseChapter.aggregate({ where: { courseId: cid }, _max: { sortOrder: true } });
      await db.courseChapter.create({ data: { courseId: cid, title, description, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
    }
    invalidate(TAGS.courses);
    return { ok: true, message: id ? "فصل ویرایش شد." : "فصل اضافه شد." };
  });
}

export async function deleteChapterAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    const lessons = await db.courseLesson.findMany({ where: { chapterId: id }, select: { id: true } });
    await deleteCourseVideos({ lessonIds: lessons.map((l) => l.id) });
    await db.courseChapter.delete({ where: { id } });
    invalidate(TAGS.courses);
    return { ok: true, message: "فصل و جلسات آن حذف شدند." };
  });
}

const lessonSchema = z.object({
  courseId: z.number().int().positive(),
  chapterId: z.number().int().positive(),
  id: z.number().int().positive().optional(),
  title: text(255, "عنوان جلسه"),
  description: optionalText(5000),
  durationSeconds: z.coerce.number().int().min(0).max(86400 * 2).default(0),
});

export async function saveLessonAction(input: z.input<typeof lessonSchema>): Promise<ActionResult<{ id: number }>> {
  return adminAction(async () => {
    const parsed = lessonSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { courseId, chapterId, id, title, description, durationSeconds } = parsed.data;
    const chapter = await db.courseChapter.findFirst({ where: { id: BigInt(chapterId), courseId: BigInt(courseId) }, select: { id: true } });
    if (!chapter) throw new UserFacingError("فصل انتخاب‌شده پیدا نشد.");

    let lessonId: bigint;
    if (id) {
      const current = await db.courseLesson.findFirst({ where: { id: BigInt(id), chapter: { courseId: BigInt(courseId) } }, select: { chapterId: true } });
      if (!current) throw new UserFacingError("جلسه پیدا نشد.");
      const moved = current.chapterId !== chapter.id;
      const sortOrder = moved ? ((await db.courseLesson.aggregate({ where: { chapterId: chapter.id }, _max: { sortOrder: true } }))._max.sortOrder ?? -1) + 1 : undefined;
      await db.courseLesson.update({ where: { id: BigInt(id) }, data: { chapterId: chapter.id, title, description, durationSeconds, ...(sortOrder !== undefined ? { sortOrder } : {}) } });
      lessonId = BigInt(id);
    } else {
      const last = await db.courseLesson.aggregate({ where: { chapterId: chapter.id }, _max: { sortOrder: true } });
      lessonId = (await db.courseLesson.create({ data: { chapterId: chapter.id, title, description, durationSeconds, sortOrder: (last._max.sortOrder ?? -1) + 1 }, select: { id: true } })).id;
    }
    invalidate(TAGS.courses);
    return { ok: true, message: id ? "جلسه ویرایش شد." : "جلسه اضافه شد.", data: { id: Number(lessonId) } };
  });
}

export async function deleteLessonAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    const lesson = await db.courseLesson.findUniqueOrThrow({ where: { id }, select: { videoId: true } });
    if (lesson.videoId) await deleteCourseVideo(lesson.videoId);
    await db.courseLesson.delete({ where: { id } });
    invalidate(TAGS.courses);
    return { ok: true, message: "جلسه حذف شد." };
  });
}

export async function removeLessonVideoAction(rawLessonId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const lesson = await db.courseLesson.findUniqueOrThrow({ where: { id: parseId(rawLessonId) }, select: { videoId: true } });
    if (lesson.videoId) await deleteCourseVideo(lesson.videoId);
    invalidate(TAGS.courses);
    return { ok: true, message: "ویدیوی جلسه حذف شد." };
  });
}

const orderSchema = z.object({
  courseId: z.number().int().positive(),
  chapters: z.array(z.object({ id: z.number().int().positive(), lessons: z.array(z.number().int().positive()).max(1000) })).max(500),
});

/** Persists drag-and-drop ordering (chapters, lessons and lesson moves between chapters). */
export async function reorderCurriculumAction(input: z.input<typeof orderSchema>): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = orderSchema.safeParse(input);
    if (!parsed.success) throw new UserFacingError("ترتیب ارسالی نامعتبر است.");
    const courseId = BigInt(parsed.data.courseId);
    const chapters = await db.courseChapter.findMany({ where: { courseId }, select: { id: true, lessons: { select: { id: true } } } });
    const chapterIds = new Set(chapters.map((c) => Number(c.id)));
    const lessonIds = new Set(chapters.flatMap((c) => c.lessons.map((l) => Number(l.id))));
    const sentLessons = parsed.data.chapters.flatMap((c) => c.lessons);
    if (
      parsed.data.chapters.length !== chapterIds.size ||
      !parsed.data.chapters.every((c) => chapterIds.has(c.id)) ||
      sentLessons.length !== lessonIds.size ||
      !sentLessons.every((l) => lessonIds.has(l)) ||
      new Set(sentLessons).size !== sentLessons.length
    )
      throw new UserFacingError("ساختار سرفصل‌ها تغییر کرده است. صفحه را دوباره بارگذاری کنید.");

    await db.$transaction(
      parsed.data.chapters.flatMap((c, ci) => [
        db.courseChapter.update({ where: { id: BigInt(c.id) }, data: { sortOrder: ci } }),
        ...c.lessons.map((l, li) => db.courseLesson.update({ where: { id: BigInt(l) }, data: { chapterId: BigInt(c.id), sortOrder: li } })),
      ])
    );
    invalidate(TAGS.courses);
    return { ok: true };
  });
}
