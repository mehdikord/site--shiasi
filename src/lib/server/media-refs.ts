import "server-only";
import type { MediaKindName } from "@/lib/media";
import { UserFacingError } from "./action";
import { db } from "./db";

const kindLabel: Record<MediaKindName, string> = { image: "تصویر", video: "ویدیو", audio: "فایل صوتی", document: "سند" };

/** Ensures a referenced media id exists and has the expected kind. */
export async function assertMediaKind(id: number | null | undefined, kind: MediaKindName) {
  if (!id) return;
  const m = await db.media.findUnique({ where: { id: BigInt(id) }, select: { kind: true } });
  if (!m) throw new UserFacingError("فایل انتخاب‌شده در رسانه پیدا نشد.");
  if (m.kind !== kind) throw new UserFacingError(`فایل انتخاب‌شده باید ${kindLabel[kind]} باشد.`);
}
