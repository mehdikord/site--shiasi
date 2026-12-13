import type { MediaValue } from "@/components/admin/media/media-picker";
import type { CourseVideoInfo } from "@/lib/course-video";

export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CourseFormat = "video" | "live_online" | "in_person";

export type CourseFormValues = {
  id?: number;
  categoryId: number | null;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  cover: MediaValue;
  previewVideo: MediaValue;
  price: number | null;
  salePrice: number | null;
  level: CourseLevel;
  format: CourseFormat;
  outcomes: string[];
  audience: string[];
  isFeatured: boolean;
  isActive: boolean;
  publishedAt: string | null;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  ogImage: MediaValue;
  noindex: boolean;
};

export type CourseInput = Omit<CourseFormValues, "cover" | "previewVideo" | "ogImage"> & {
  coverId: number | null;
  previewVideoId: number | null;
  ogImageId: number | null;
  slugAuto: boolean;
};

export type CurriculumLesson = {
  id: number;
  title: string;
  description: string | null;
  durationSeconds: number;
  video: CourseVideoInfo | null;
};

export type CurriculumChapter = {
  id: number;
  title: string;
  description: string | null;
  lessons: CurriculumLesson[];
};

export type CategoryOption = { id: number; name: string; isActive: boolean };
