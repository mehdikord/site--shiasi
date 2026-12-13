import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { mediaUrl } from "@/lib/media";
import type { ServiceIcon, ServiceItem, TestimonialItem } from "@/lib/public-types";
import { db } from "../db";

export const FALLBACK_SERVICE_IMAGE = "/images/clinical.jpg";

export async function getServices(): Promise<ServiceItem[]> {
  "use cache";
  cacheTag(TAGS.services, TAGS.media);
  cacheLife("hours");
  const rows = await db.service.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { image: { select: { path: true } } } });
  return rows.map((s) => ({
    id: Number(s.id),
    slug: s.slug,
    title: s.title,
    short: s.shortDescription,
    description: s.description,
    image: s.image ? mediaUrl(s.image.path) : FALLBACK_SERVICE_IMAGE,
    icon: s.icon as ServiceIcon,
    features: Array.isArray(s.features) ? (s.features as unknown[]).filter((x): x is string => typeof x === "string") : [],
    duration: s.duration ?? "",
    modes: [...(s.inPerson ? (["حضوری"] as const) : []), ...(s.online ? (["آنلاین"] as const) : [])],
    ctaTarget: s.ctaTarget === "courses" ? "courses" : "booking",
  }));
}

export async function getTestimonials(): Promise<TestimonialItem[]> {
  "use cache";
  cacheTag(TAGS.testimonials, TAGS.media);
  cacheLife("hours");
  const rows = await db.testimonial.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { avatar: { select: { path: true } } } });
  return rows.map((t) => ({ name: t.name, role: t.role ?? "", avatar: t.avatar ? mediaUrl(t.avatar.path) : null, text: t.content, rating: Math.min(5, Math.max(1, t.rating)) }));
}

export async function getAbout() {
  "use cache";
  cacheTag(TAGS.about);
  cacheLife("hours");
  const order = [{ sortOrder: "asc" as const }, { id: "asc" as const }];
  const [education, timeline, credentials, honors, stats] = await Promise.all([
    db.education.findMany({ orderBy: order }),
    db.experience.findMany({ orderBy: order }),
    db.credential.findMany({ orderBy: order }),
    db.honor.findMany({ orderBy: order }),
    db.siteStat.findMany({ orderBy: order }),
  ]);
  return {
    education: education.map((e) => ({ year: e.year, title: e.title, place: e.place ?? "" })),
    timeline: timeline.map((e) => ({ period: e.period, title: e.title, text: e.description ?? "" })),
    credentials: credentials.map((c) => ({ title: c.title, detail: c.detail ?? "", icon: c.icon })),
    honors: honors.map((h) => ({ year: h.year, title: h.title })),
    stats: stats.map((s) => ({ value: s.value, suffix: s.suffix ?? "", label: s.label })),
  };
}
