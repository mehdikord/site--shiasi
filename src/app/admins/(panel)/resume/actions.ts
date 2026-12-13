"use server";

import { z } from "zod";
import { RESUME_KINDS, type ResumeKind } from "@/components/admin/resume/config";
import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, parseId, UserFacingError } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { optionalText, sortOrder, text } from "@/lib/validation";

const CREDENTIAL_ICONS = ["badge", "users", "award", "certificate", "heart", "graduation"] as const;

const schemas = {
  education: z.object({ title: text(255, "عنوان"), place: optionalText(255), year: text(50, "سال"), sortOrder: sortOrder() }),
  experience: z.object({ title: text(255, "عنوان"), period: text(50, "بازه‌ی زمانی"), description: optionalText(3000), sortOrder: sortOrder() }),
  credentials: z.object({ title: text(255, "عنوان"), detail: optionalText(255), icon: z.enum(CREDENTIAL_ICONS, { error: "آیکن را انتخاب کنید." }), sortOrder: sortOrder() }),
  honors: z.object({ title: text(255, "عنوان"), year: text(50, "سال"), sortOrder: sortOrder() }),
  stats: z.object({
    label: text(150, "عنوان"),
    value: z.coerce.number({ error: "عدد را وارد کنید." }).int("عدد صحیح وارد کنید.").min(0, "عدد نامعتبر است.").max(4_000_000_000, "عدد خیلی بزرگ است."),
    suffix: optionalText(10),
    sortOrder: sortOrder(),
  }),
} satisfies Record<ResumeKind, z.ZodType>;

/* Prisma delegates differ per model; this narrow interface is all we need. */
type Delegate = {
  create(args: { data: Record<string, unknown> }): Promise<unknown>;
  update(args: { where: { id: bigint }; data: Record<string, unknown> }): Promise<unknown>;
  delete(args: { where: { id: bigint } }): Promise<unknown>;
};

function delegate(kind: ResumeKind): Delegate {
  const map: Record<ResumeKind, unknown> = {
    education: db.education,
    experience: db.experience,
    credentials: db.credential,
    honors: db.honor,
    stats: db.siteStat,
  };
  return map[kind] as Delegate;
}

function assertKind(kind: unknown): ResumeKind {
  if (!RESUME_KINDS.includes(kind as ResumeKind)) throw new UserFacingError("بخش نامعتبر است.");
  return kind as ResumeKind;
}

export async function saveResumeItemAction(rawKind: ResumeKind, input: { id?: number; values: Record<string, unknown> }): Promise<ActionResult> {
  return adminAction(async () => {
    const kind = assertKind(rawKind);
    const parsed = schemas[kind].safeParse(input?.values ?? {});
    if (!parsed.success) return invalid(parsed.error);
    const data = parsed.data as Record<string, unknown>;
    if (input.id) await delegate(kind).update({ where: { id: parseId(input.id) }, data });
    else await delegate(kind).create({ data });
    invalidate(TAGS.about);
    return { ok: true, message: input.id ? "تغییرات ذخیره شد." : "مورد جدید اضافه شد." };
  });
}

export async function deleteResumeItemAction(rawKind: ResumeKind, rawId: number): Promise<ActionResult> {
  return adminAction(async () => {
    const kind = assertKind(rawKind);
    await delegate(kind).delete({ where: { id: parseId(rawId) } });
    invalidate(TAGS.about);
    return { ok: true, message: "حذف شد." };
  });
}
