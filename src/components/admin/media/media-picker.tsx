"use client";

import { useState } from "react";
import { ImagePlus, RefreshCw, Trash2, Video } from "lucide-react";
import { MediaBrowser } from "@/components/admin/media/media-browser";
import { MediaThumb } from "@/components/admin/media/media-thumb";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatBytes, toFa } from "@/lib/format";
import type { MediaItem, MediaKindName } from "@/lib/media";
import { cn } from "@/lib/utils";

/** Modal media library used to pick a file anywhere in the panel. */
export function MediaPickerDialog({
  open,
  onOpenChange,
  accept,
  onPick,
  title,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  accept?: MediaKindName[];
  onPick: (item: MediaItem) => void;
  title?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="flex h-[min(860px,92svh)] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[min(1180px,96vw)]">
        <DialogHeader className="border-b border-sage-900/[0.06] px-6 py-4 text-right">
          <DialogTitle className="text-base font-bold">{title ?? "انتخاب از رسانه"}</DialogTitle>
          <DialogDescription className="text-xs">از فایل‌های موجود انتخاب کنید یا فایل جدید آپلود کنید. دوبار کلیک = انتخاب سریع.</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {open && (
            <MediaBrowser
              mode="pick"
              accept={accept}
              onPick={(item) => {
                onPick(item);
                onOpenChange(false);
              }}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export type MediaValue = Pick<MediaItem, "id" | "url" | "kind" | "fileName" | "extension" | "alt" | "size" | "width" | "height"> | null;

/** Form field showing the selected media with change/remove controls. */
export function MediaField({
  value,
  onChange,
  accept = ["image"],
  aspect = "aspect-video",
  label = "انتخاب تصویر",
  invalid,
}: {
  value: MediaValue;
  onChange: (v: MediaValue) => void;
  accept?: MediaKindName[];
  aspect?: string;
  label?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const Icon = accept.includes("video") && !accept.includes("image") ? Video : ImagePlus;

  return (
    <>
      {value ? (
        <div className={cn("group relative overflow-hidden rounded-2xl ring-1 ring-sage-900/[0.08]", invalid && "ring-destructive")}>
          {value.kind === "video" ? (
            <video src={value.url} controls preload="metadata" className={cn("w-full bg-black object-contain", aspect)} />
          ) : (
            <MediaThumb item={value} className={aspect} sizes="480px" />
          )}
          <div className="flex items-center gap-2 border-t border-sage-900/[0.06] bg-white px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-xs text-sage-900/60" dir="ltr">
              {value.fileName} · {formatBytes(value.size)}
              {value.width ? ` · ${toFa(value.width)}×${toFa(value.height ?? 0)}` : ""}
            </span>
            <Button type="button" size="sm" variant="ghost" className="rounded-lg" onClick={() => setOpen(true)}>
              <RefreshCw className="size-3.5" />
              تغییر
            </Button>
            <Button type="button" size="icon-sm" variant="ghost" className="rounded-lg text-rose-600 hover:bg-rose-50" onClick={() => onChange(null)} aria-label="حذف">
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sage-900/12 bg-sage-50/40 text-sage-900/60 transition hover:border-sage-500/60 hover:bg-sage-50",
            aspect,
            invalid && "border-destructive/60"
          )}
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-sage-600 shadow-sm ring-1 ring-sage-900/[0.06]">
            <Icon className="size-5" />
          </span>
          <span className="text-sm font-semibold">{label}</span>
          <span className="text-xs text-sage-900/45">از کتابخانه‌ی رسانه</span>
        </button>
      )}
      <MediaPickerDialog open={open} onOpenChange={setOpen} accept={accept} onPick={(m) => onChange(m)} />
    </>
  );
}
