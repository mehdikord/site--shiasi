import type { MetadataRoute } from "next";
import { getArticleSlugs } from "@/lib/server/queries/articles";
import { getCourseSlugs } from "@/lib/server/queries/courses";

const base = () => (process.env.APP_URL ?? "https://drshiasi.ir").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, articles] = await Promise.all([getCourseSlugs(), getArticleSlugs()]);
  const url = (path: string) => `${base()}${path}`;
  const pages: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/courses"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/services"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/blog"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: url("/contact"), changeFrequency: "yearly", priority: 0.5 },
  ];
  return [
    ...pages,
    ...courses.map((c) => ({ url: url(`/courses/${encodeURIComponent(c.slug)}`), lastModified: c.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...articles.map((a) => ({ url: url(`/blog/${encodeURIComponent(a.slug)}`), lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
