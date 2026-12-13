"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CloudUpload, FileVideo, Loader2, Pause, Play, RefreshCw, ShieldCheck, Trash2, WifiOff, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import type { ActionResult } from "@/lib/action";
import { COURSE_VIDEO_ACCEPT, COURSE_VIDEO_MAX_BYTES, courseVideoExt, type CourseVideoInfo } from "@/lib/course-video";
import { formatBytes, formatDuration, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { videoUploads, type UploadTask } from "./video-upload-store";

function etaText(sec: number | null) {
  if (sec == null || !Number.isFinite(sec)) return "در حال محاسبه…";
  if (sec < 60) return `${toFa(Math.ceil(sec))} ثانیه مانده`;
  if (sec < 3600) return `${toFa(Math.ceil(sec / 60))} دقیقه مانده`;
  return `${toFa(Math.floor(sec / 3600))} ساعت و ${toFa(Math.ceil((sec % 3600) / 60))} دقیقه مانده`;
}

export function validateVideoFile(file: File): string | null {
  if (!courseVideoExt(file.name)) return "فرمت فایل پشتیبانی نمی‌شود. فرمت‌های مجاز: mp4، mov، m4v، webm، mkv";
  if (file.size > COURSE_VIDEO_MAX_BYTES) return "حجم فایل بیش از ۲۰ گیگابایت است.";
  if (file.size === 0) return "فایل خالی است.";
  return null;
}

/** Upload / progress / stored-video controls for one lesson. */
export function LessonVideo({
  courseId,
  lessonId,
  video,
  task,
  removeAction,
}: {
  courseId: number;
  lessonId: number;
  video: CourseVideoInfo | null;
  task?: UploadTask;
  removeAction: (lessonId: number) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(false);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const err = validateVideoFile(file);
    if (err) return void toast.error(err);
    videoUploads.start(file, courseId, lessonId, () => {
      toast.success(`ویدیوی «${file.name}» با موفقیت آپلود شد.`);
      router.refresh();
      setTimeout(() => videoUploads.dismiss(lessonId), 4000);
    });
  };

  const fileInput = (
    <input
      ref={input}
      type="file"
      accept={COURSE_VIDEO_ACCEPT}
      className="hidden"
      onChange={(e) => {
        pick(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );

  if (task && task.status !== "done") {
    const pct = task.size ? Math.floor((task.uploaded / task.size) * 100) : 0;
    const active = task.status === "uploading" || task.status === "preparing" || task.status === "completing";
    return (
      <div className={cn("rounded-xl border px-3.5 py-3", task.status === "error" ? "border-rose-200 bg-rose-50/60" : "border-sage-200 bg-sage-50/60")}>
        <div className="flex items-center gap-3">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", task.status === "error" ? "bg-rose-100 text-rose-600" : "bg-white text-sage-700 ring-1 ring-sage-900/[0.06]")}>
            {task.status === "offline" ? <WifiOff className="size-4" /> : active ? <Loader2 className="size-4 animate-spin" /> : <CloudUpload className="size-4" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-sage-950" dir="auto">
              {task.fileName}
            </p>
            <p className="text-[11.5px] text-sage-900/55">
              {task.status === "preparing" && "در حال آماده‌سازی…"}
              {task.status === "uploading" && (
                <>
                  {formatBytes(task.uploaded)} از {formatBytes(task.size)} · {formatBytes(task.speed)}/ث · {etaText(task.eta)}
                </>
              )}
              {task.status === "paused" && `متوقف شده · ${formatBytes(task.uploaded)} از ${formatBytes(task.size)}`}
              {task.status === "offline" && "اتصال اینترنت قطع است؛ پس از اتصال، آپلود خودکار ادامه می‌یابد."}
              {task.status === "completing" && "در حال نهایی‌سازی و بررسی فایل…"}
              {task.status === "error" && <span className="text-rose-700">{task.error}</span>}
            </p>
          </div>
          <span className="text-sm font-bold text-sage-900 tabular-nums">٪{toFa(pct)}</span>
          <div className="flex items-center gap-0.5">
            {(task.status === "uploading" || task.status === "offline") && (
              <Button type="button" size="icon-sm" variant="ghost" className="rounded-lg" onClick={() => videoUploads.pause(lessonId)} aria-label="توقف موقت">
                <Pause className="size-4" />
              </Button>
            )}
            {(task.status === "paused" || task.status === "error") && (
              <Button type="button" size="icon-sm" variant="ghost" className="rounded-lg text-sage-700" onClick={() => videoUploads.resume(lessonId)} aria-label="ادامه‌ی آپلود">
                {task.status === "error" ? <RefreshCw className="size-4" /> : <Play className="size-4" />}
              </Button>
            )}
            {task.status !== "completing" && (
              <Button type="button" size="icon-sm" variant="ghost" className="rounded-lg text-rose-600 hover:bg-rose-50" onClick={() => videoUploads.cancel(lessonId)} aria-label="لغو آپلود">
                <X className="size-4" />
              </Button>
            )}
          </div>
        </div>
        <Progress value={pct} className="mt-3 h-1.5 bg-white [&>[data-slot=progress-indicator]]:bg-sage-600" />
        {task.resumed && task.status === "uploading" && <p className="mt-2 text-[11px] text-sage-700">آپلود قبلی پیدا شد و از همان نقطه ادامه می‌یابد.</p>}
      </div>
    );
  }

  if (task?.status === "done" && !video) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-3 text-[13px] text-emerald-800">
        <CheckCircle2 className="size-4" /> آپلود کامل شد…
      </div>
    );
  }

  if (video?.status === "ready") {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sage-900/[0.08] bg-white px-3.5 py-2.5">
        {fileInput}
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15">
          <ShieldCheck className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-sage-950" dir="auto">
            {video.originalName}
          </p>
          <p className="text-[11.5px] text-sage-900/55">
            {formatBytes(video.size)}
            {video.durationSeconds ? ` · ${formatDuration(video.durationSeconds)}` : ""} · فایل محافظت‌شده
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button type="button" size="sm" variant="ghost" className="h-8 rounded-lg text-sage-700" onClick={() => setPreview(true)}>
            <Play className="size-3.5" /> پیش‌نمایش
          </Button>
          <Button type="button" size="sm" variant="ghost" className="h-8 rounded-lg text-sage-700" onClick={() => input.current?.click()}>
            <RefreshCw className="size-3.5" /> جایگزینی
          </Button>
          <ConfirmButton
            trigger={
              <Button type="button" size="icon-sm" variant="ghost" className="rounded-lg text-rose-600 hover:bg-rose-50" aria-label="حذف ویدیو">
                <Trash2 className="size-4" />
              </Button>
            }
            title="حذف ویدیوی جلسه؟"
            description="فایل ویدیو برای همیشه از فضای ذخیره‌سازی حذف می‌شود و خریداران دیگر به آن دسترسی نخواهند داشت."
            onConfirm={async () => {
              const res = await removeAction(lessonId);
              if (res.ok) toast.success(res.message ?? "حذف شد.");
              else toast.error(res.error);
              return res.ok;
            }}
          />
        </div>
        <Dialog open={preview} onOpenChange={setPreview}>
          <DialogContent dir="rtl" className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-3xl">
            <DialogHeader className="px-5 py-4 text-right">
              <DialogTitle className="truncate text-sm">{video.originalName}</DialogTitle>
              <DialogDescription className="text-xs">پیش‌نمایش مخصوص مدیر — این آدرس برای کاربران قابل استفاده نیست.</DialogDescription>
            </DialogHeader>
            {preview && (
              <video src={`/api/admins/course-videos/${video.id}/stream`} controls autoPlay controlsList="nodownload" className="aspect-video w-full bg-black" />
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <DropZone onFile={pick}>
      {fileInput}
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="flex w-full items-center gap-3 rounded-xl border border-dashed border-sage-900/15 bg-sage-50/30 px-3.5 py-3 text-start transition hover:border-sage-500 hover:bg-sage-50"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-sage-600 ring-1 ring-sage-900/[0.06]">
          <FileVideo className="size-4" />
        </span>
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold text-sage-900">آپلود ویدیوی جلسه</span>
          <span className="text-[11.5px] text-sage-900/50">فایل را اینجا رها کنید یا کلیک کنید · تا ۲۰ گیگابایت · قابل ادامه پس از قطعی</span>
        </span>
      </button>
    </DropZone>
  );
}

function DropZone({ onFile, children }: { onFile: (f: File | undefined) => void; children: React.ReactNode }) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setOver(false);
        onFile(e.dataTransfer.files[0]);
      }}
      className={cn("rounded-xl transition", over && "ring-2 ring-sage-500 ring-offset-2")}
    >
      {children}
    </div>
  );
}
