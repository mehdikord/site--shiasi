"use client";

import { useState, useTransition } from "react";
import { Check, Copy, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteMediaAction, updateMediaAction } from "@/app/admins/(panel)/media/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Field, inputCls } from "@/components/admin/form/field";
import { MediaThumb } from "@/components/admin/media/media-thumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatBytes, formatDuration, toFa } from "@/lib/format";
import { formatJalaliDateTime } from "@/lib/jalali";
import type { MediaFolderItem, MediaItem } from "@/lib/media";

export function MediaDetails({
  item,
  folders,
  onClose,
  onUpdated,
  onDeleted,
}: {
  item: MediaItem | null;
  folders: MediaFolderItem[];
  onClose: () => void;
  onUpdated: (item: MediaItem) => void;
  onDeleted: (id: number) => void;
}) {
  return (
    <Sheet open={!!item} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="left" dir="rtl" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
        {item && <DetailsBody key={item.id} item={item} folders={folders} onUpdated={onUpdated} onDeleted={onDeleted} />}
      </SheetContent>
    </Sheet>
  );
}

function DetailsBody({ item, folders, onUpdated, onDeleted }: { item: MediaItem; folders: MediaFolderItem[]; onUpdated: (i: MediaItem) => void; onDeleted: (id: number) => void }) {
  const [form, setForm] = useState({
    title: item.title ?? "",
    alt: item.alt ?? "",
    fileBase: item.fileName.replace(/\.[^.]+$/, ""),
    folderId: item.folderId,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${item.url}` : item.url;
  const pathChanges = form.fileBase !== item.fileName.replace(/\.[^.]+$/, "") || form.folderId !== item.folderId;

  const save = () =>
    start(async () => {
      const res = await updateMediaAction(item.id, form);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        return void toast.error(res.error);
      }
      setErrors({});
      toast.success(res.message);
      if (res.data) onUpdated(res.data);
    });

  return (
    <div className="flex flex-col">
      <SheetHeader className="border-b border-sage-900/[0.06] p-5 text-right">
        <SheetTitle className="truncate text-base" dir="ltr">
          {item.fileName}
        </SheetTitle>
        <SheetDescription>جزئیات و ویرایش فایل</SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-5 p-5">
        <div className="overflow-hidden rounded-2xl ring-1 ring-sage-900/[0.07]">
          {item.kind === "video" ? (
            <video src={item.url} controls preload="metadata" className="aspect-video w-full bg-black" />
          ) : item.kind === "audio" ? (
            <div className="p-4">
              <audio src={item.url} controls className="w-full" />
            </div>
          ) : (
            <MediaThumb item={item} className="aspect-[4/3]" sizes="420px" />
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-sage-50 p-1.5 ps-3 ring-1 ring-sage-900/[0.06]">
          <span className="min-w-0 flex-1 truncate text-xs text-sage-900/70" dir="ltr">
            {fullUrl}
          </span>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={async () => {
              await navigator.clipboard.writeText(fullUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            aria-label="کپی آدرس"
          >
            {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
          </Button>
          <Button size="icon-sm" variant="ghost" asChild aria-label="باز کردن">
            <a href={item.url} target="_blank" rel="noopener">
              <ExternalLink className="size-4" />
            </a>
          </Button>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-white p-4 text-xs ring-1 ring-sage-900/[0.06]">
          <div>
            <dt className="text-sage-900/45">نوع</dt>
            <dd className="mt-0.5 font-medium text-sage-900" dir="ltr">
              {item.mimeType}
            </dd>
          </div>
          <div>
            <dt className="text-sage-900/45">حجم</dt>
            <dd className="mt-0.5 font-medium text-sage-900">{formatBytes(item.size)}</dd>
          </div>
          {item.width && (
            <div>
              <dt className="text-sage-900/45">ابعاد</dt>
              <dd className="mt-0.5 font-medium text-sage-900">
                {toFa(item.width)} × {toFa(item.height ?? 0)} پیکسل
              </dd>
            </div>
          )}
          {item.durationSeconds ? (
            <div>
              <dt className="text-sage-900/45">مدت</dt>
              <dd className="mt-0.5 font-medium text-sage-900">{formatDuration(item.durationSeconds)}</dd>
            </div>
          ) : null}
          <div className="col-span-2">
            <dt className="text-sage-900/45">تاریخ آپلود</dt>
            <dd className="mt-0.5 font-medium text-sage-900">{formatJalaliDateTime(item.createdAt)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-sage-900/45">نام اصلی فایل</dt>
            <dd className="mt-0.5 truncate font-medium text-sage-900" dir="ltr">
              {item.originalName}
            </dd>
          </div>
        </dl>

        <Field label="عنوان" error={errors.title}>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
        </Field>
        {item.kind === "image" && (
          <Field label="متن جایگزین (alt)" error={errors.alt} hint="برای سئو و دسترس‌پذیری؛ توضیح کوتاه محتوای تصویر.">
            <Input value={form.alt} onChange={(e) => setForm({ ...form, alt: e.target.value })} className={inputCls} />
          </Field>
        )}
        <Field label="نام فایل (لاتین)" error={errors.fileBase}>
          <div className="flex items-center gap-1.5" dir="ltr">
            <Input value={form.fileBase} onChange={(e) => setForm({ ...form, fileBase: e.target.value.toLowerCase() })} className={`${inputCls} text-left`} />
            <span className="text-sm text-sage-900/50">.{item.extension}</span>
          </div>
        </Field>
        <Field label="پوشه">
          <Select value={form.folderId ? String(form.folderId) : "root"} onValueChange={(v) => setForm({ ...form, folderId: v === "root" ? null : Number(v) })}>
            <SelectTrigger className="h-10 w-full rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="root">ریشه</SelectItem>
              {folders.map((f) => (
                <SelectItem key={f.id} value={String(f.id)}>
                  {f.name} — /{f.path}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        {pathChanges && (
          <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-6 text-amber-800 ring-1 ring-amber-600/15">
            با تغییر نام یا پوشه، آدرس فایل عوض می‌شود. تصاویر داخل مقالات و دوره‌ها به‌صورت خودکار به آدرس جدید اشاره می‌کنند، اما لینک‌هایی که خارج از سایت منتشر شده‌اند از کار می‌افتند.
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Button onClick={save} disabled={pending} className="h-10 flex-1 rounded-xl bg-sage-800 hover:bg-sage-900">
            {pending && <Loader2 className="size-4 animate-spin" />}
            ذخیره‌ی تغییرات
          </Button>
          <ConfirmButton
            trigger={
              <Button variant="outline" className="h-10 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                <Trash2 className="size-4" />
                حذف
              </Button>
            }
            description="فایل برای همیشه از فضای ذخیره‌سازی حذف می‌شود. اگر در دوره یا مقاله‌ای استفاده شده باشد، حذف انجام نمی‌شود."
            onConfirm={async () => {
              const res = await deleteMediaAction([item.id]);
              if (!res.ok) {
                toast.error(res.error);
                return false;
              }
              toast.success(res.message);
              onDeleted(item.id);
            }}
          />
        </div>
      </div>
    </div>
  );
}
