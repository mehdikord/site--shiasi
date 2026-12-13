import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { TAGS } from "@/lib/cache-tags";
import { formatDuration } from "@/lib/format";
import { courseFormatLabel, courseLevelLabel } from "@/lib/labels";
import { mediaUrl } from "@/lib/media";
import type { CourseCategoryItem, CourseDetail, CourseSummary } from "@/lib/public-types";
import { db } from "../db";
import { renderRichText } from "../rich-render";
import { getSettings } from "../settings";

export const FALLBACK_COURSE_IMAGE = "/images/course-books.jpg";

/** Courses visible on the site: active, published (scheduled ones appear when due) and in an active category. */
export const visibleCourse = (): Prisma.CourseWhereInput => ({
  isActive: true,
  publishedAt: { lte: new Date() },
  category: { isActive: true },
});

const summarySelect = {
  id: true,
  slug: true,
  title: true,
  shortDescription: true,
  price: true,
  salePrice: true,
  level: true,
  format: true,
  isFeatured: true,
  publishedAt: true,
  category: { select: { slug: true, name: true } },
  cover: { select: { path: true } },
  chapters: { select: { lessons: { select: { durationSeconds: true } } } },
  _count: { select: { enrollments: true } },
} satisfies Prisma.CourseSelect;

type SummaryRow = Prisma.CourseGetPayload<{ select: typeof summarySelect }>;

function toSummary(c: SummaryRow): CourseSummary {
  const lessons = c.chapters.flatMap((ch) => ch.lessons);
  const seconds = lessons.reduce((n, l) => n + l.durationSeconds, 0);
  return {
    id: Number(c.id),
    slug: c.slug,
    title: c.title,
    subtitle: c.shortDescription,
    category: c.category.slug,
    categoryLabel: c.category.name,
    image: c.cover ? mediaUrl(c.cover.path) : FALLBACK_COURSE_IMAGE,
    price: c.price,
    salePrice: c.salePrice != null && c.salePrice < c.price ? c.salePrice : undefined,
    hours: Math.round((seconds / 3600) * 10) / 10,
    seconds,
    lessonsCount: lessons.length,
    level: courseLevelLabel[c.level],
    format: courseFormatLabel[c.format],
    students: c._count.enrollments,
    popular: c.isFeatured,
    publishedAt: (c.publishedAt ?? new Date(0)).toISOString(),
  };
}

export async function getCourses(): Promise<CourseSummary[]> {
  "use cache";
  cacheTag(TAGS.courses, TAGS.media);
  cacheLife("hours");
  const rows = await db.course.findMany({ where: visibleCourse(), orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }], select: summarySelect });
  return rows.map(toSummary);
}

export async function getFeaturedCourses(limit = 3): Promise<CourseSummary[]> {
  const all = await getCourses();
  return [...all.filter((c) => c.popular), ...all.filter((c) => !c.popular)].slice(0, limit);
}

export async function getCourseCategories(): Promise<CourseCategoryItem[]> {
  "use cache";
  cacheTag(TAGS.courses);
  cacheLife("hours");
  const rows = await db.courseCategory.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { slug: true, name: true, _count: { select: { courses: { where: visibleCourse() } } } },
  });
  return rows.filter((c) => c._count.courses > 0).map((c) => ({ slug: c.slug, label: c.name, count: c._count.courses }));
}

export async function getCourseSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache";
  cacheTag(TAGS.courses);
  cacheLife("hours");
  const rows = await db.course.findMany({ where: { ...visibleCourse(), noindex: false }, select: { slug: true, updatedAt: true } });
  return rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt.toISOString() }));
}

export async function getCourse(slug: string): Promise<CourseDetail | null> {
  "use cache";
  cacheTag(TAGS.courses, TAGS.media, `course:${slug}`);
  cacheLife("hours");
  if (!slug || slug.length > 191) return null;
  const c = await db.course.findFirst({
    where: { slug, ...visibleCourse() },
    select: {
      ...summarySelect,
      description: true,
      outcomes: true,
      audience: true,
      seoTitle: true,
      seoDescription: true,
      seoKeywords: true,
      canonicalUrl: true,
      noindex: true,
      ogImage: { select: { path: true } },
      previewVideo: { select: { path: true, mimeType: true } },
      chapters: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { title: true, description: true, lessons: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { title: true, durationSeconds: true } } },
      },
    },
  });
  if (!c) return null;
  const [rich, settings] = await Promise.all([renderRichText(c.description), getSettings()]);
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const summary = toSummary(c);
  return {
    ...summary,
    descriptionHtml: rich.html,
    toc: rich.toc,
    outcomes: strings(c.outcomes),
    audience: strings(c.audience),
    syllabus: c.chapters.map((ch) => ({
      title: ch.title,
      description: ch.description,
      lessons: ch.lessons.map((l) => ({ title: l.title, duration: l.durationSeconds ? formatDuration(l.durationSeconds) : "" })),
    })),
    instructor: settings.general.instructorName,
    instructorBio: settings.general.instructorBio,
    previewVideo: c.previewVideo ? { url: mediaUrl(c.previewVideo.path), mimeType: c.previewVideo.mimeType } : null,
    seo: {
      title: c.seoTitle || c.title,
      description: c.seoDescription || c.shortDescription,
      keywords: c.seoKeywords,
      canonical: c.canonicalUrl,
      ogImage: c.ogImage ? mediaUrl(c.ogImage.path) : summary.image,
      noindex: c.noindex,
    },
  };
}

