import "server-only";
import type { MediaValue } from "@/components/admin/media/media-picker";
import type { ServiceFormValues } from "@/components/admin/services/types";
import type { Media } from "@/generated/prisma/client";
import { db } from "@/lib/server/db";
import { toMediaItem } from "@/lib/server/media-service";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function mediaValue(m: Media | null): MediaValue {
  if (!m) return null;
  const { id, url, kind, fileName, extension, alt, size, width, height } = toMediaItem(m);
  return { id, url, kind, fileName, extension, alt, size, width, height };
}

export const emptyService = (): ServiceFormValues => ({
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  image: null,
  icon: "brain",
  features: [],
  duration: "",
  inPerson: true,
  online: true,
  ctaTarget: "booking",
  sortOrder: 0,
  isActive: true,
});

export async function loadService(id: bigint): Promise<ServiceFormValues | null> {
  const s = await db.service.findUnique({ where: { id }, include: { image: true } });
  if (!s) return null;
  return {
    id: Number(s.id),
    title: s.title,
    slug: s.slug,
    shortDescription: s.shortDescription,
    description: s.description,
    image: mediaValue(s.image),
    icon: s.icon,
    features: strings(s.features),
    duration: s.duration ?? "",
    inPerson: s.inPerson,
    online: s.online,
    ctaTarget: s.ctaTarget === "courses" ? "courses" : "booking",
    sortOrder: s.sortOrder,
    isActive: s.isActive,
  };
}
