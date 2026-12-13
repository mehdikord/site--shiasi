import "server-only";
import type { CategoryOption, CourseFormValues, CurriculumChapter } from "@/components/admin/courses/types";
import type { MediaValue } from "@/components/admin/media/media-picker";
import type { Media } from "@/generated/prisma/client";
import { db } from "@/lib/server/db";
import { toMediaItem } from "@/lib/server/media-service";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function mediaValue(m: Media | null): MediaValue {
  if (!m) return null;
  const { id, url, kind, fileName, extension, alt, size, width, height } = toMediaItem(m);
  return { id, url, kind, fileName, extension, alt, size, width, height };
}

export const emptyCourse = (): CourseFormValues => ({
  categoryId: null,
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  cover: null,
  previewVideo: null,
  price: null,
  salePrice: null,
  level: "beginner",
  format: "video",
  outcomes: [],
  audience: [],
  isFeatured: false,
  isActive: false,
  publishedAt: null,
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  canonicalUrl: "",
  ogImage: null,
  noindex: false,
});

export async function loadCategories(): Promise<CategoryOption[]> {
  const rows = await db.courseCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true, isActive: true } });
  return rows.map((c) => ({ id: Number(c.id), name: c.name, isActive: c.isActive }));
}

export async function loadCourse(id: bigint) {
  const c = await db.course.findUnique({ where: { id }, include: { cover: true, previewVideo: true, ogImage: true } });
  if (!c) return null;
  const values: CourseFormValues = {
    id: Number(c.id),
    categoryId: Number(c.categoryId),
    title: c.title,
    slug: c.slug,
    shortDescription: c.shortDescription,
    description: c.description,
    cover: mediaValue(c.cover),
    previewVideo: mediaValue(c.previewVideo),
    price: c.price,
    salePrice: c.salePrice,
    level: c.level,
    format: c.format,
    outcomes: strings(c.outcomes),
    audience: strings(c.audience),
    isFeatured: c.isFeatured,
    isActive: c.isActive,
    publishedAt: c.publishedAt?.toISOString() ?? null,
    seoTitle: c.seoTitle ?? "",
    seoDescription: c.seoDescription ?? "",
    seoKeywords: c.seoKeywords ?? "",
    canonicalUrl: c.canonicalUrl ?? "",
    ogImage: mediaValue(c.ogImage),
    noindex: c.noindex,
  };
  return values;
}

export async function loadCurriculum(courseId: bigint): Promise<CurriculumChapter[]> {
  const chapters = await db.courseChapter.findMany({
    where: { courseId },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { lessons: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { video: true } } },
  });
  return chapters.map((ch) => ({
    id: Number(ch.id),
    title: ch.title,
    description: ch.description,
    lessons: ch.lessons.map((l) => ({
      id: Number(l.id),
      title: l.title,
      description: l.description,
      durationSeconds: l.durationSeconds,
      video: l.video
        ? { id: Number(l.video.id), status: l.video.status, originalName: l.video.originalName, size: Number(l.video.size), durationSeconds: l.video.durationSeconds }
        : null,
    })),
  }));
}
