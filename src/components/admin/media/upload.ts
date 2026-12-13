"use client";

import type { MediaItem } from "@/lib/media";

/** Reads the duration of a local video/audio file (seconds) without uploading it. */
export function readMediaDuration(file: File): Promise<number | null> {
  if (!/^(video|audio)\//.test(file.type)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const el = document.createElement(file.type.startsWith("video") ? "video" : "audio");
    const url = URL.createObjectURL(file);
    const done = (v: number | null) => {
      URL.revokeObjectURL(url);
      el.removeAttribute("src");
      resolve(v);
    };
    const timer = setTimeout(() => done(null), 10_000);
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      clearTimeout(timer);
      done(Number.isFinite(el.duration) ? el.duration : null);
    };
    el.onerror = () => {
      clearTimeout(timer);
      done(null);
    };
    el.src = url;
  });
}

export class UploadError extends Error {
  constructor(
    message: string,
    public retryable: boolean
  ) {
    super(message);
  }
}

/** Uploads one file to the media library with progress reporting. */
export function uploadMediaFile(
  file: File,
  opts: { folderId: number | null; duration: number | null; onProgress: (ratio: number) => void; signal?: AbortSignal }
): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams({ name: file.name });
    if (opts.folderId) params.set("folderId", String(opts.folderId));
    if (opts.duration) params.set("duration", String(Math.round(opts.duration)));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admins/media/upload?${params}`);
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.upload.onprogress = (e) => e.lengthComputable && opts.onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let body: { item?: MediaItem; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.item) return resolve(body.item);
      reject(new UploadError(body.error ?? "آپلود ناموفق بود.", xhr.status >= 500 || xhr.status === 0 || xhr.status === 429));
    };
    xhr.onerror = () => reject(new UploadError("اتصال قطع شد.", true));
    xhr.onabort = () => reject(new UploadError("لغو شد.", false));
    opts.signal?.addEventListener("abort", () => xhr.abort());
    xhr.send(file);
  });
}
