import "server-only";
import { randomBytes } from "node:crypto";
import { Readable } from "node:stream";
import { fileTypeFromBuffer } from "file-type";
import { imageSize } from "image-size";
import { revalidateTag } from "next/cache";
import { MediaKind, type Media, type MediaFolder } from "@/generated/prisma/client";
import { asciiSlug } from "@/lib/slug";
import { MEDIA_MAX_BYTES, MEDIA_TYPES, RESERVED_ROOT_SLUGS, mediaUrl, type MediaFolderItem, type MediaItem } from "@/lib/media";
import { UserFacingError } from "./action";
import { db } from "./db";
import { copyObject, deleteObject, deleteObjects, PUBLIC_PREFIX, putStream } from "./storage";

export const MEDIA_TAG = "media";

export function toMediaItem(m: Media): MediaItem {
  return {
    id: Number(m.id),
    url: mediaUrl(m.path),
    path: m.path,
    folderId: m.folderId ? Number(m.folderId) : null,
    fileName: m.fileName,
    originalName: m.originalName,
    mimeType: m.mimeType,
    extension: m.extension,
    kind: m.kind,
    size: Number(m.size),
    width: m.width,
    height: m.height,
    durationSeconds: m.durationSeconds,
    title: m.title,
    alt: m.alt,
    createdAt: m.createdAt.toISOString(),
  };
}

export function toFolderItem(f: MediaFolder): MediaFolderItem {
  return { id: Number(f.id), parentId: f.parentId ? Number(f.parentId) : null, name: f.name, slug: f.slug, path: f.path };
}

function invalidate() {
  // Media paths are embedded in public pages (covers, content); refresh them.
  for (const tag of [MEDIA_TAG, "courses", "articles", "services", "testimonials"]) revalidateTag(tag, "max");
}

// ── Folders ──────────────────────────────────────────────────────────────────

function folderSlug(name: string): string {
  return asciiSlug(name, 60) || `folder-${randomBytes(3).toString("hex")}`;
}

export async function createFolder(name: string, parentId: bigint | null, slugInput?: string) {
  const parent = parentId ? await db.mediaFolder.findUnique({ where: { id: parentId } }) : null;
  if (parentId && !parent) throw new UserFacingError("پوشه‌ی والد پیدا نشد.");
  const slug = slugInput ? asciiSlug(slugInput, 60) : folderSlug(name);
  if (!slug) throw new UserFacingError("نام لاتین پوشه معتبر نیست.");
  if (!parent && RESERVED_ROOT_SLUGS.includes(slug)) throw new UserFacingError(`نام «${slug}» برای پوشه‌ی اصلی رزرو شده است.`);
  const path = parent ? `${parent.path}/${slug}` : slug;
  const exists = await db.mediaFolder.findUnique({ where: { path } });
  if (exists) throw new UserFacingError("پوشه‌ای با این نام در این مسیر وجود دارد.");
  const folder = await db.mediaFolder.create({ data: { name: name.trim(), slug, path, parentId: parent?.id ?? null } });
  return toFolderItem(folder);
}

/** Renames a folder (display name and/or URL segment). Changing the segment moves every nested file. */
export async function updateFolder(id: bigint, name: string, slugInput: string) {
  const folder = await db.mediaFolder.findUnique({ where: { id } });
  if (!folder) throw new UserFacingError("پوشه پیدا نشد.");
  const slug = asciiSlug(slugInput, 60);
  if (!slug) throw new UserFacingError("نام لاتین پوشه معتبر نیست.");
  if (!folder.parentId && RESERVED_ROOT_SLUGS.includes(slug)) throw new UserFacingError(`نام «${slug}» رزرو شده است.`);

  if (slug === folder.slug) {
    await db.mediaFolder.update({ where: { id }, data: { name: name.trim() } });
    return;
  }

  const parentPath = folder.path.includes("/") ? folder.path.slice(0, folder.path.lastIndexOf("/")) : "";
  const newPath = parentPath ? `${parentPath}/${slug}` : slug;
  if (await db.mediaFolder.findUnique({ where: { path: newPath } })) throw new UserFacingError("پوشه‌ای با این نام وجود دارد.");

  const oldPrefix = `${folder.path}/`;
  const newPrefix = `${newPath}/`;
  const files = await db.media.findMany({ where: { path: { startsWith: oldPrefix } } });

  // Copy objects first; DB is updated only once every copy succeeded.
  const moved: { id: bigint; path: string; storageKey: string; oldKey: string }[] = [];
  for (const f of files) {
    const path = newPrefix + f.path.slice(oldPrefix.length);
    const storageKey = PUBLIC_PREFIX + path;
    await copyObject(f.storageKey, storageKey);
    moved.push({ id: f.id, path, storageKey, oldKey: f.storageKey });
  }

  const subfolders = await db.mediaFolder.findMany({ where: { path: { startsWith: oldPrefix } } });
  await db.$transaction([
    db.mediaFolder.update({ where: { id }, data: { name: name.trim(), slug, path: newPath } }),
    ...subfolders.map((s) => db.mediaFolder.update({ where: { id: s.id }, data: { path: newPrefix + s.path.slice(oldPrefix.length) } })),
    ...moved.map((m) => db.media.update({ where: { id: m.id }, data: { path: m.path, storageKey: m.storageKey } })),
  ]);
  await deleteObjects(moved.map((m) => m.oldKey)).catch((e) => console.error("[media] cleanup failed", e));
  invalidate();
}

export async function deleteFolder(id: bigint) {
  const folder = await db.mediaFolder.findUnique({ where: { id }, include: { _count: { select: { files: true, children: true } } } });
  if (!folder) throw new UserFacingError("پوشه پیدا نشد.");
  if (folder._count.files || folder._count.children) throw new UserFacingError("فقط پوشه‌های خالی قابل حذف هستند.");
  await db.mediaFolder.delete({ where: { id } });
}

// ── Files ────────────────────────────────────────────────────────────────────

async function uniquePath(folderPath: string, base: string, ext: string): Promise<string> {
  const prefix = folderPath ? `${folderPath}/` : "";
  let candidate = `${prefix}${base}.${ext}`;
  for (let n = 2; await db.media.findUnique({ where: { path: candidate }, select: { id: true } }); n++) {
    candidate = `${prefix}${base}-${n}.${ext}`;
    if (n > 500) candidate = `${prefix}${base}-${randomBytes(4).toString("hex")}.${ext}`;
  }
  return candidate;
}

function baseNameOf(originalName: string): string {
  const withoutExt = originalName.replace(/\.[^.]+$/, "");
  return asciiSlug(withoutExt, 70) || `file-${randomBytes(4).toString("hex")}`;
}

/** Reads from a web stream until at least `n` bytes are buffered. */
async function readHead(reader: ReadableStreamDefaultReader<Uint8Array>, n: number) {
  const chunks: Uint8Array[] = [];
  let total = 0;
  let done = false;
  while (total < n) {
    const r = await reader.read();
    if (r.done) {
      done = true;
      break;
    }
    chunks.push(r.value);
    total += r.value.byteLength;
  }
  return { head: Buffer.concat(chunks), done };
}

type UploadInput = {
  body: ReadableStream<Uint8Array>;
  declaredSize: number;
  originalName: string;
  folderId: bigint | null;
  durationSeconds: number | null;
  adminId: number;
};

/**
 * Streams an upload to storage after validating its real type from the file
 * signature, enforcing per-kind size limits while streaming.
 */
export async function uploadMedia(input: UploadInput): Promise<MediaItem> {
  const folder = input.folderId ? await db.mediaFolder.findUnique({ where: { id: input.folderId } }) : null;
  if (input.folderId && !folder) throw new UserFacingError("پوشه‌ی مقصد پیدا نشد.");

  const reader = input.body.getReader();
  const { head, done } = await readHead(reader, 4100);
  const detected = await fileTypeFromBuffer(head);
  const type = detected ? MEDIA_TYPES[detected.mime] : undefined;
  if (!detected || !type) {
    await reader.cancel().catch(() => {});
    throw new UserFacingError("نوع فایل مجاز نیست. فرمت‌های مجاز: تصویر (JPG, PNG, WEBP, GIF, AVIF)، ویدیو (MP4, WEBM)، صوت و PDF.");
  }
  const limit = MEDIA_MAX_BYTES[type.kind];
  if (input.declaredSize > limit) {
    await reader.cancel().catch(() => {});
    throw new UserFacingError(`حجم فایل بیش از حد مجاز است (حداکثر ${Math.round(limit / 1024 / 1024)} مگابایت).`);
  }

  const path = await uniquePath(folder?.path ?? "", baseNameOf(input.originalName), type.ext);
  const storageKey = PUBLIC_PREFIX + path;

  let size = head.byteLength;
  let width: number | null = null;
  let height: number | null = null;

  if (type.kind === "image") {
    // Images are small: buffer fully so we can read the real dimensions.
    const chunks: Buffer[] = [head];
    if (!done) {
      for (;;) {
        const r = await reader.read();
        if (r.done) break;
        size += r.value.byteLength;
        if (size > limit) {
          await reader.cancel().catch(() => {});
          throw new UserFacingError("حجم فایل بیش از حد مجاز است.");
        }
        chunks.push(Buffer.from(r.value));
      }
    }
    const buffer = Buffer.concat(chunks);
    try {
      const dim = imageSize(buffer);
      width = dim.width ?? null;
      height = dim.height ?? null;
    } catch {
      throw new UserFacingError("فایل تصویر معتبر نیست.");
    }
    await putStream(storageKey, buffer, detected.mime);
  } else {
    let exceeded = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(head));
        if (done) controller.close();
      },
      async pull(controller) {
        const r = await reader.read();
        if (r.done) return controller.close();
        size += r.value.byteLength;
        if (size > limit) {
          exceeded = true;
          await reader.cancel().catch(() => {});
          return controller.error(new UserFacingError("حجم فایل بیش از حد مجاز است."));
        }
        controller.enqueue(r.value);
      },
      cancel() {
        return reader.cancel();
      },
    });
    try {
      await putStream(storageKey, Readable.fromWeb(stream as import("node:stream/web").ReadableStream), detected.mime);
    } catch (e) {
      if (exceeded) throw new UserFacingError("حجم فایل بیش از حد مجاز است.");
      throw e;
    }
  }

  const fileName = path.split("/").pop()!;
  const media = await db.media.create({
    data: {
      folderId: folder?.id ?? null,
      path,
      storageKey,
      fileName,
      originalName: input.originalName.slice(0, 255),
      mimeType: detected.mime,
      extension: type.ext,
      kind: type.kind as MediaKind,
      size: BigInt(size),
      width,
      height,
      durationSeconds: type.kind === "video" || type.kind === "audio" ? input.durationSeconds : null,
      uploadedBy: BigInt(input.adminId),
    },
  });
  revalidateTag(MEDIA_TAG, "max");
  return toMediaItem(media);
}

/** Updates metadata; optionally renames the file and/or moves it to another folder. */
export async function updateMedia(id: bigint, data: { title: string | null; alt: string | null; fileBase?: string; folderId?: bigint | null }) {
  const media = await db.media.findUnique({ where: { id } });
  if (!media) throw new UserFacingError("فایل پیدا نشد.");

  const targetFolderId = data.folderId === undefined ? media.folderId : data.folderId;
  const folder = targetFolderId ? await db.mediaFolder.findUnique({ where: { id: targetFolderId } }) : null;
  if (targetFolderId && !folder) throw new UserFacingError("پوشه‌ی مقصد پیدا نشد.");

  const currentBase = media.fileName.replace(/\.[^.]+$/, "");
  const base = data.fileBase !== undefined ? asciiSlug(data.fileBase, 70) : currentBase;
  if (!base) throw new UserFacingError("نام فایل باید شامل حروف یا اعداد لاتین باشد.");

  let path = media.path;
  const folderChanged = (targetFolderId ?? null)?.toString() !== (media.folderId ?? null)?.toString();
  if (folderChanged || base !== currentBase) {
    path = await uniquePath(folder?.path ?? "", base, media.extension);
  }

  if (path !== media.path) {
    const storageKey = PUBLIC_PREFIX + path;
    await copyObject(media.storageKey, storageKey);
    await db.media.update({
      where: { id },
      data: { title: data.title, alt: data.alt, path, storageKey, fileName: path.split("/").pop()!, folderId: folder?.id ?? null },
    });
    await deleteObject(media.storageKey).catch((e) => console.error("[media] cleanup failed", e));
  } else {
    await db.media.update({ where: { id }, data: { title: data.title, alt: data.alt } });
  }
  invalidate();
}

export async function deleteMedia(ids: bigint[]) {
  const items = await db.media.findMany({
    where: { id: { in: ids } },
    include: {
      _count: {
        select: { courseCovers: true, coursePreviews: true, courseOgImages: true, articleCovers: true, articleOgImages: true, services: true, testimonials: true },
      },
    },
  });
  const used = items.filter((m) => Object.values(m._count).some((n) => n > 0));
  if (used.length) {
    throw new UserFacingError(
      `${used.length === 1 ? `فایل «${used[0].fileName}»` : `${used.length} فایل`} در دوره‌ها، مقالات یا بخش‌های دیگر استفاده شده‌اند. ابتدا آن‌ها را از محل استفاده جدا کنید.`
    );
  }
  await db.media.deleteMany({ where: { id: { in: items.map((m) => m.id) } } });
  await deleteObjects(items.map((m) => m.storageKey)).catch((e) => console.error("[media] storage delete failed", e));
  invalidate();
}
