/** Shared (client + server) rules for paid course video files. */

export const COURSE_VIDEO_EXTENSIONS: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/x-m4v",
  mov: "video/quicktime",
  webm: "video/webm",
  mkv: "video/x-matroska",
};

export const COURSE_VIDEO_ACCEPT = ".mp4,.m4v,.mov,.webm,.mkv,video/mp4,video/quicktime,video/webm,video/x-matroska";
export const COURSE_VIDEO_MAX_BYTES = 20 * 1024 ** 3; // 20 GB
export const COURSE_VIDEO_MIN_PART = 10 * 1024 ** 2; // 10 MiB
export const MAX_PARTS = 9_000;

export function courseVideoExt(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ext in COURSE_VIDEO_EXTENSIONS ? ext : null;
}

export function partSizeFor(size: number): number {
  const mib = 1024 ** 2;
  return Math.max(COURSE_VIDEO_MIN_PART, Math.ceil(size / MAX_PARTS / mib) * mib);
}

export type CourseVideoInfo = {
  id: number;
  status: "uploading" | "ready" | "failed";
  originalName: string;
  size: number;
  durationSeconds: number | null;
};
