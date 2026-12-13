import { toLatinDigits } from "./phone";

/**
 * URL slug that keeps Persian letters (SEO-friendly for Persian content) and
 * Latin letters/digits; everything else collapses to single dashes.
 */
export function slugify(input: string, maxLength = 120): string {
  return toLatinDigits(input)
    .normalize("NFKC")
    .replace(/[‌‏‎]/g, "-") // ZWNJ & direction marks
    .replace(/[ي]/g, "ی")
    .replace(/[ك]/g, "ک")
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, maxLength)
    .replace(/-$/g, "");
}

/** Slug restricted to ASCII — used for storage paths (folders and file names). */
export function asciiSlug(input: string, maxLength = 80): string {
  return toLatinDigits(input)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, maxLength)
    .replace(/-$/g, "");
}

export const SLUG_RE = /^[a-z0-9؀-ۿ]+(?:-[a-z0-9؀-ۿ]+)*$/;
