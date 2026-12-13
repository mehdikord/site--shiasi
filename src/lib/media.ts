/** Shared (client + server) media helpers & limits. */

export type MediaKindName = "image" | "video" | "audio" | "document";

export type MediaItem = {
  id: number;
  url: string;
  path: string;
  folderId: number | null;
  fileName: string;
  originalName: string;
  mimeType: string;
  extension: string;
  kind: MediaKindName;
  size: number;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  title: string | null;
  alt: string | null;
  createdAt: string;
};

export type MediaFolderItem = {
  id: number;
  parentId: number | null;
  name: string;
  slug: string;
  path: string;
};

/** Allowed types — detected from file content (magic bytes), never trusted from the client. */
export const MEDIA_TYPES: Record<string, { kind: MediaKindName; ext: string }> = {
  "image/jpeg": { kind: "image", ext: "jpg" },
  "image/png": { kind: "image", ext: "png" },
  "image/webp": { kind: "image", ext: "webp" },
  "image/gif": { kind: "image", ext: "gif" },
  "image/avif": { kind: "image", ext: "avif" },
  "video/mp4": { kind: "video", ext: "mp4" },
  "video/webm": { kind: "video", ext: "webm" },
  "audio/mpeg": { kind: "audio", ext: "mp3" },
  "audio/mp4": { kind: "audio", ext: "m4a" },
  "audio/x-m4a": { kind: "audio", ext: "m4a" },
  "audio/ogg": { kind: "audio", ext: "ogg" },
  "audio/wav": { kind: "audio", ext: "wav" },
  "application/pdf": { kind: "document", ext: "pdf" },
};

export const MEDIA_MAX_BYTES: Record<MediaKindName, number> = {
  image: 15 * 1024 * 1024,
  video: 800 * 1024 * 1024,
  audio: 100 * 1024 * 1024,
  document: 50 * 1024 * 1024,
};

export const MEDIA_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif", "avif", "mp4", "webm", "mp3", "m4a", "ogg", "wav", "pdf"];

export const MEDIA_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,audio/*,application/pdf";

/** Top-level folder names that would clash with app routes or static assets. */
export const RESERVED_ROOT_SLUGS = ["images", "_next", "api", "admins", "private", "dl", "fonts", "static"];

/** Public URL of a media file:  /products/images/image.png */
export function mediaUrl(path: string): string {
  return "/" + path.split("/").map(encodeURIComponent).join("/");
}

export const COURSE_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska", "video/x-m4v"];
export const COURSE_VIDEO_MAX_BYTES = 20 * 1024 * 1024 * 1024; // 20 GB
