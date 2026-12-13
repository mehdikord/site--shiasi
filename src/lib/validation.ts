import { z } from "zod";
import { SLUG_RE, slugify } from "./slug";

/** Shared zod building blocks (client + server). */

const clean = (v: unknown) => (typeof v === "string" ? v.replace(/\u0000/g, "").trim() : v);

export const text = (max: number, label = "این فیلد") =>
  z.preprocess(clean, z.string({ error: `${label} الزامی است.` }).min(1, `${label} الزامی است.`).max(max, `${label} حداکثر ${max} کاراکتر است.`));

export const optionalText = (max: number) =>
  z.preprocess(
    (v) => {
      const c = clean(v);
      return c === "" || c === undefined ? null : c;
    },
    z.string().max(max, `حداکثر ${max} کاراکتر مجاز است.`).nullable()
  );

/** Slug: normalized with slugify; when empty falls back to `from` at refine time. */
export const slug = () =>
  z.preprocess(
    (v) => (typeof v === "string" ? slugify(v, 180) : v),
    z.string().max(180, "نامک خیلی طولانی است.").refine((s) => s === "" || SLUG_RE.test(s), "نامک فقط می‌تواند شامل حروف، اعداد و خط تیره باشد.")
  );

export const sortOrder = () => z.coerce.number().int("عدد صحیح وارد کنید.").min(0, "حداقل ۰").max(100000, "عدد خیلی بزرگ است.").default(0);

export const id = () => z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER);
export const optionalId = () =>
  z.preprocess((v) => (v === "" || v === undefined || v === 0 ? null : v), z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).nullable());

export const bool = () => z.boolean().default(false);

/** Absolute https URL or site-relative path. */
export const optionalUrl = () =>
  optionalText(500).refine((v) => v === null || /^https?:\/\/[^\s]+$/i.test(v) || /^\/[^\s]*$/.test(v), "آدرس معتبر وارد کنید.");

export const stringList = (maxItems = 30, maxLen = 300) =>
  z.array(z.preprocess(clean, z.string().min(1).max(maxLen, `هر مورد حداکثر ${maxLen} کاراکتر است.`))).max(maxItems, `حداکثر ${maxItems} مورد مجاز است.`);
