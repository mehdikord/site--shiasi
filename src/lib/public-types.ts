/** Data shapes the public site renders (built from the database by lib/server/queries). */

import type { TocItem } from "@/lib/server/rich-render-types";

export type SeoMeta = {
  title: string;
  description: string;
  keywords: string | null;
  canonical: string | null;
  ogImage: string | null;
  noindex: boolean;
};

export type CourseCategoryItem = { slug: string; label: string; count: number };

export type CourseSummary = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  image: string;
  price: number;
  salePrice?: number;
  hours: number;
  seconds: number;
  lessonsCount: number;
  level: string;
  format: string;
  students: number;
  popular: boolean;
  publishedAt: string;
};

export type SyllabusSection = { title: string; description: string | null; lessons: { title: string; duration: string }[] };

export type CourseDetail = CourseSummary & {
  descriptionHtml: string;
  toc: TocItem[];
  outcomes: string[];
  audience: string[];
  syllabus: SyllabusSection[];
  instructor: string;
  instructorBio: string;
  previewVideo: { url: string; mimeType: string } | null;
  seo: SeoMeta;
};

export type ArticleSummary = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categorySlug: string;
  image: string;
  date: string;
  publishedAt: string;
  readTime: string;
  author: string;
  featured: boolean;
  tags: { name: string; slug: string }[];
};

export type ArticleDetail = ArticleSummary & { html: string; toc: TocItem[]; updatedAt: string; seo: SeoMeta };

export type ServiceIcon = "brain" | "user" | "heart" | "home" | "video" | "graduation" | "users" | "baby";

export type ServiceItem = {
  id: number;
  slug: string;
  title: string;
  short: string;
  description: string;
  image: string;
  icon: ServiceIcon;
  features: string[];
  duration: string;
  modes: ("حضوری" | "آنلاین")[];
  ctaTarget: "booking" | "courses";
};

export type TestimonialItem = { name: string; role: string; avatar: string | null; text: string; rating: number };
