"use server";

import type { TaxonomyInput } from "@/components/admin/taxonomy/types";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { resolveSlug, taxonomySchema } from "@/lib/server/taxonomy";

export async function saveTagAction(input: TaxonomyInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = taxonomySchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { id, name } = parsed.data;
    if (name.length > 100) return { ok: false, error: "نام برچسب حداکثر ۱۰۰ کاراکتر است.", fieldErrors: { name: "حداکثر ۱۰۰ کاراکتر" } };
    const recordId = id ? BigInt(id) : undefined;
    const notSelf = recordId ? { NOT: { id: recordId } } : {};

    const slug = await resolveSlug(parsed.data.slug, name, async (s) => !!(await db.tag.findFirst({ where: { slug: s, ...notSelf }, select: { id: true } })));
    if (await db.tag.findFirst({ where: { slug, ...notSelf }, select: { id: true } }))
      return { ok: false, error: "این نامک قبلاً استفاده شده است.", fieldErrors: { slug: "این نامک تکراری است." } };

    if (recordId) await db.tag.update({ where: { id: recordId }, data: { name, slug } });
    else await db.tag.create({ data: { name, slug } });

    invalidate(TAGS.articles);
    return { ok: true, message: recordId ? "برچسب به‌روزرسانی شد." : "برچسب ایجاد شد." };
  });
}

export async function deleteTagAction(rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const id = parseId(rawId);
    // Pivot rows cascade; articles simply lose this tag.
    await db.tag.delete({ where: { id } });
    invalidate(TAGS.articles);
    return { ok: true, message: "برچسب حذف شد." };
  });
}
