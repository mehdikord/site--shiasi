"use client";

import { useSyncExternalStore } from "react";
import { readMediaDuration } from "@/components/admin/media/upload";
import type { CourseVideoInfo } from "@/lib/course-video";

/**
 * Resumable, direct-to-storage uploader for large course videos.
 *
 * - The file is split into parts and PUT straight to object storage with
 *   short-lived presigned URLs (the app server never proxies video bytes).
 * - Parts upload in parallel, each retried with exponential backoff; when the
 *   browser goes offline the queue waits for the connection to come back.
 * - Pause/resume keeps finished parts. Re-selecting the same file later (even
 *   after a reload) resumes from the parts the storage already has.
 * - The store lives at module level so uploads survive client navigations.
 */

export type UploadStatus = "preparing" | "uploading" | "paused" | "offline" | "completing" | "done" | "error";

export type UploadTask = {
  lessonId: number;
  courseId: number;
  fileName: string;
  size: number;
  status: UploadStatus;
  uploaded: number;
  speed: number; // bytes/s
  eta: number | null; // seconds
  resumed: boolean;
  error?: string;
  result?: CourseVideoInfo;
};

type Internal = {
  task: UploadTask;
  file: File;
  videoId?: number;
  partSize: number;
  totalParts: number;
  done: Set<number>;
  inflight: Map<number, { xhr: XMLHttpRequest; loaded: number }>;
  urls: Map<number, { url: string; exp: number }>;
  samples: { t: number; bytes: number }[];
  duration: number | null;
  runId: number;
  onDone?: (video: CourseVideoInfo) => void;
};

const CONCURRENCY = 4;
const MAX_ATTEMPTS = 8;

const tasks = new Map<number, Internal>();
const listeners = new Set<() => void>();
let snapshot: Record<number, UploadTask> = {};

function emit() {
  snapshot = Object.fromEntries([...tasks].map(([k, v]) => [k, v.task]));
  for (const l of listeners) l();
}

function patch(it: Internal, p: Partial<UploadTask>) {
  it.task = { ...it.task, ...p };
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useUploads(): Record<number, UploadTask> {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => EMPTY
  );
}
const EMPTY: Record<number, UploadTask> = {};

export function hasActiveUploads() {
  return [...tasks.values()].some((t) => ["preparing", "uploading", "offline", "completing"].includes(t.task.status));
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", (e) => {
    if (hasActiveUploads()) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
}

async function api<T>(url: string, body?: unknown, method = "POST"): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw new RetryableError("ارتباط با سرور برقرار نشد.");
  }
  let data: { error?: string } & T;
  try {
    data = await res.json();
  } catch {
    data = {} as typeof data;
  }
  if (!res.ok) {
    const msg = data.error ?? "خطای سرور";
    if (res.status >= 500 || res.status === 429) throw new RetryableError(msg);
    throw new Error(msg);
  }
  return data;
}

class RetryableError extends Error {}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function waitOnline() {
  if (navigator.onLine) return Promise.resolve();
  return new Promise<void>((resolve) => window.addEventListener("online", () => resolve(), { once: true }));
}

function updateProgress(it: Internal) {
  let bytes = 0;
  for (const n of it.done) bytes += n < it.totalParts ? it.partSize : it.task.size - it.partSize * (it.totalParts - 1);
  for (const f of it.inflight.values()) bytes += f.loaded;
  const now = performance.now();
  it.samples.push({ t: now, bytes });
  while (it.samples.length > 2 && now - it.samples[0].t > 8000) it.samples.shift();
  const first = it.samples[0];
  const dt = (now - first.t) / 1000;
  const speed = dt > 0.5 ? Math.max(0, (bytes - first.bytes) / dt) : it.task.speed;
  const eta = speed > 0 ? (it.task.size - bytes) / speed : null;
  it.task = { ...it.task, uploaded: Math.min(bytes, it.task.size), speed, eta };
  scheduleEmit();
}

let emitTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleEmit() {
  if (emitTimer) return;
  emitTimer = setTimeout(() => {
    emitTimer = null;
    emit();
  }, 150);
}

async function signedUrl(it: Internal, part: number): Promise<string> {
  const cached = it.urls.get(part);
  if (cached && cached.exp > Date.now() + 60_000) return cached.url;
  // Sign this part and a window of upcoming ones in one request.
  const wanted: number[] = [];
  for (let n = part; n <= it.totalParts && wanted.length < 24; n++) if (!it.done.has(n)) wanted.push(n);
  const { urls, expiresIn } = await api<{ urls: Record<string, string>; expiresIn: number }>(`/api/admins/course-videos/${it.videoId}/parts`, { parts: wanted });
  const exp = Date.now() + expiresIn * 1000;
  for (const [n, url] of Object.entries(urls)) it.urls.set(Number(n), { url, exp });
  const got = it.urls.get(part);
  if (!got) throw new Error("آدرس آپلود دریافت نشد.");
  return got.url;
}

function putPart(it: Internal, part: number, url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const start = (part - 1) * it.partSize;
    const blob = it.file.slice(start, Math.min(start + it.partSize, it.task.size));
    const xhr = new XMLHttpRequest();
    const entry = { xhr, loaded: 0 };
    it.inflight.set(part, entry);
    xhr.open("PUT", url);
    xhr.upload.onprogress = (e) => {
      entry.loaded = e.loaded;
      updateProgress(it);
    };
    xhr.onload = () => {
      it.inflight.delete(part);
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      if (xhr.status === 403) it.urls.delete(part); // URL expired: re-sign on retry
      reject(new RetryableError(`HTTP ${xhr.status}`));
    };
    xhr.onerror = () => {
      it.inflight.delete(part);
      reject(new RetryableError("network"));
    };
    xhr.onabort = () => {
      it.inflight.delete(part);
      reject(new DOMException("aborted", "AbortError"));
    };
    xhr.send(blob);
  });
}

async function uploadPart(it: Internal, part: number, runId: number) {
  for (let attempt = 1; ; attempt++) {
    if (it.runId !== runId) throw new DOMException("aborted", "AbortError");
    try {
      await waitOnline();
      const url = await signedUrl(it, part);
      await putPart(it, part, url);
      it.done.add(part);
      updateProgress(it);
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      if (!(e instanceof RetryableError) || attempt >= MAX_ATTEMPTS) throw e;
      if (!navigator.onLine) {
        patch(it, { status: "offline" });
        await waitOnline();
        if (it.runId === runId) patch(it, { status: "uploading" });
      } else {
        await sleep(Math.min(30_000, 1000 * 2 ** (attempt - 1)) + Math.random() * 500);
      }
    }
  }
}

async function run(it: Internal) {
  const runId = ++it.runId;
  try {
    if (!it.videoId) {
      patch(it, { status: "preparing", error: undefined });
      it.duration ??= await readMediaDuration(it.file);
      const init = await api<{ videoId: number; partSize: number; uploaded: { partNumber: number; size: number }[]; resumed: boolean }>(
        "/api/admins/course-videos",
        { courseId: it.task.courseId, lessonId: it.task.lessonId, name: it.file.name, size: it.file.size, lastModified: it.file.lastModified }
      );
      if (it.runId !== runId) return;
      it.videoId = init.videoId;
      it.partSize = init.partSize;
      it.totalParts = Math.ceil(it.task.size / init.partSize);
      for (const p of init.uploaded) {
        const expected = p.partNumber < it.totalParts ? it.partSize : it.task.size - it.partSize * (it.totalParts - 1);
        if (p.size === expected) it.done.add(p.partNumber);
      }
      it.task = { ...it.task, resumed: init.resumed && init.uploaded.length > 0 };
    }

    patch(it, { status: "uploading", error: undefined });
    it.samples = [];
    updateProgress(it);

    const queue: number[] = [];
    for (let n = 1; n <= it.totalParts; n++) if (!it.done.has(n)) queue.push(n);
    const worker = async () => {
      while (queue.length && it.runId === runId) await uploadPart(it, queue.shift()!, runId);
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
    if (it.runId !== runId) return;

    patch(it, { status: "completing", eta: null });
    let result: { video: CourseVideoInfo } | null = null;
    for (let attempt = 1; !result; attempt++) {
      try {
        result = await api<{ video: CourseVideoInfo }>(`/api/admins/course-videos/${it.videoId}/complete`, {
          lessonId: it.task.lessonId,
          durationSeconds: it.duration,
        });
      } catch (e) {
        if (!(e instanceof RetryableError) || attempt >= 4) throw e;
        await sleep(2000 * attempt);
      }
    }
    patch(it, { status: "done", uploaded: it.task.size, result: result.video });
    it.onDone?.(result.video);
  } catch (e) {
    if ((e as Error).name === "AbortError" || it.runId !== runId) return;
    abortInflight(it); // stop sibling workers; finished parts are kept for resume
    patch(it, { status: "error", speed: 0, eta: null, error: (e as Error).message || "آپلود ناموفق بود." });
  }
}

function abortInflight(it: Internal) {
  it.runId++;
  for (const f of it.inflight.values()) f.xhr.abort();
  it.inflight.clear();
}

export const videoUploads = {
  start(file: File, courseId: number, lessonId: number, onDone?: (video: CourseVideoInfo) => void) {
    const prev = tasks.get(lessonId);
    if (prev) abortInflight(prev);
    const it: Internal = {
      task: { lessonId, courseId, fileName: file.name, size: file.size, status: "preparing", uploaded: 0, speed: 0, eta: null, resumed: false },
      file,
      partSize: 0,
      totalParts: 0,
      done: new Set(),
      inflight: new Map(),
      urls: new Map(),
      samples: [],
      duration: null,
      runId: 0,
      onDone,
    };
    tasks.set(lessonId, it);
    emit();
    void run(it);
  },
  pause(lessonId: number) {
    const it = tasks.get(lessonId);
    if (!it || !["uploading", "offline", "preparing"].includes(it.task.status)) return;
    abortInflight(it);
    patch(it, { status: "paused", speed: 0, eta: null });
  },
  resume(lessonId: number) {
    const it = tasks.get(lessonId);
    if (!it || !["paused", "error"].includes(it.task.status)) return;
    void run(it);
  },
  async cancel(lessonId: number) {
    const it = tasks.get(lessonId);
    if (!it) return;
    abortInflight(it);
    tasks.delete(lessonId);
    emit();
    if (it.videoId && it.task.status !== "done") {
      await api(`/api/admins/course-videos/${it.videoId}`, undefined, "DELETE").catch(() => {});
    }
  },
  dismiss(lessonId: number) {
    const it = tasks.get(lessonId);
    if (it && (it.task.status === "done" || it.task.status === "error")) {
      tasks.delete(lessonId);
      emit();
    }
  },
};
