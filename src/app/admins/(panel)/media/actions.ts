"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action";
import type { MediaFolderItem, MediaItem, MediaKindName } from "@/lib/media";
import { adminAction, invalid, parseId } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { createFolder, deleteFolder, deleteMedia, toFolderItem, toMediaItem, updateFolder, updateMedia } from "@/lib/server/media-service";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 40;

const listSchema = z.object({
  folderId: z.number().int().positive().nullable(),
  q: z.string().trim().max(100).default(""),
  kind: z.enum(["all", "image", "video", "audio", "document"]).default("all"),
  page: z.number().int().min(1).max(10000).default(1),
});

export type MediaListResult = { items: MediaItem[]; total: number; hasMore: boolean };

export async function listMediaAction(input: z.input<typeof listSchema>): Promise<ActionResult<MediaListResult>> {
  return adminAction(async () => {
    const parsed = listSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const { folderId, q, kind, page } = parsed.data;

    const where: Prisma.MediaWhereInput = {};
    if (q) {
      // Searching looks through the whole library.
      where.OR = [{ fileName: { contains: q } }, { originalName: { contains: q } }, { title: { contains: q } }, { alt: { contains: q } }];
    } else {
      where.folderId = folderId ? BigInt(folderId) : null;
    }
    if (kind !== "all") where.kind = kind as MediaKindName;

    const [rows, total] = await Promise.all([
      db.media.findMany({ where, orderBy: { id: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
      db.media.count({ where }),
    ]);
    return { ok: true, data: { items: rows.map(toMediaItem), total, hasMore: page * PAGE_SIZE < total } };
  });
}

export async function listFoldersAction(): Promise<ActionResult<MediaFolderItem[]>> {
  return adminAction(async () => {
    const rows = await db.mediaFolder.findMany({ orderBy: { path: "asc" } });
    return { ok: true, data: rows.map(toFolderItem) };
  });
}

const folderSchema = z.object({
  name: z.string().trim().min(1, "نام پوشه را وارد کنید").max(100),
  slug: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-zA-Z0-9-]*$/, "فقط حروف لاتین، عدد و خط تیره مجاز است"),
  parentId: z.number().int().positive().nullable(),
});

export async function createFolderAction(input: z.input<typeof folderSchema>): Promise<ActionResult<MediaFolderItem>> {
  return adminAction(async () => {
    const parsed = folderSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const folder = await createFolder(parsed.data.name, parsed.data.parentId ? BigInt(parsed.data.parentId) : null, parsed.data.slug || undefined);
    return { ok: true, data: folder, message: "پوشه ساخته شد." };
  });
}

export async function updateFolderAction(id: number, input: { name: string; slug: string }): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = folderSchema.omit({ parentId: true }).safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    await updateFolder(parseId(id), parsed.data.name, parsed.data.slug || parsed.data.name);
    return { ok: true, message: "پوشه به‌روزرسانی شد." };
  });
}

export async function deleteFolderAction(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    await deleteFolder(parseId(id));
    return { ok: true, message: "پوشه حذف شد." };
  });
}

const updateSchema = z.object({
  title: z.string().trim().max(255),
  alt: z.string().trim().max(255),
  fileBase: z
    .string()
    .trim()
    .min(1, "نام فایل را وارد کنید")
    .max(70)
    .regex(/^[a-zA-Z0-9-]+$/, "فقط حروف لاتین، عدد و خط تیره"),
  folderId: z.number().int().positive().nullable(),
});

export async function updateMediaAction(id: number, input: z.input<typeof updateSchema>): Promise<ActionResult<MediaItem>> {
  return adminAction(async () => {
    const parsed = updateSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);
    const mediaId = parseId(id);
    await updateMedia(mediaId, {
      title: parsed.data.title || null,
      alt: parsed.data.alt || null,
      fileBase: parsed.data.fileBase,
      folderId: parsed.data.folderId ? BigInt(parsed.data.folderId) : null,
    });
    const fresh = await db.media.findUniqueOrThrow({ where: { id: mediaId } });
    return { ok: true, data: toMediaItem(fresh), message: "فایل به‌روزرسانی شد." };
  });
}

export async function moveMediaAction(ids: number[], folderId: number | null): Promise<ActionResult> {
  return adminAction(async () => {
    const list = z.array(z.number().int().positive()).min(1).max(200).parse(ids);
    for (const id of list) {
      const m = await db.media.findUnique({ where: { id: BigInt(id) }, select: { title: true, alt: true } });
      if (m) await updateMedia(BigInt(id), { title: m.title, alt: m.alt, folderId: folderId ? BigInt(folderId) : null });
    }
    return { ok: true, message: "فایل‌ها منتقل شدند." };
  });
}

export async function deleteMediaAction(ids: number[]): Promise<ActionResult> {
  return adminAction(async () => {
    const list = z.array(z.number().int().positive()).min(1).max(200).parse(ids);
    await deleteMedia(list.map(BigInt));
    return { ok: true, message: list.length > 1 ? "فایل‌ها حذف شدند." : "فایل حذف شد." };
  });
}
