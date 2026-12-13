import "server-only";
import { z } from "zod";
import { slugify } from "@/lib/slug";
import { optionalText, slug, sortOrder, text } from "@/lib/validation";

export const taxonomySchema = z.object({
  id: z.number().int().positive().optional(),
  name: text(150, "نام"),
  slug: slug(),
  description: optionalText(2000).optional(),
  sortOrder: sortOrder().optional(),
  isActive: z.boolean().optional(),
  seoTitle: optionalText(255).optional(),
  seoDescription: optionalText(500).optional(),
});

/**
 * Returns `wanted` when given explicitly (uniqueness then enforced by the DB),
 * otherwise a free slug derived from `source` (adds -2, -3, ...).
 */
export async function resolveSlug(wanted: string, source: string, taken: (s: string) => Promise<boolean>): Promise<string> {
  if (wanted) return wanted;
  const base = slugify(source, 170) || "item";
  let candidate = base;
  for (let i = 2; await taken(candidate); i++) candidate = `${base}-${i}`;
  return candidate;
}
