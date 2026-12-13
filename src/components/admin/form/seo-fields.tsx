"use client";

import { useSyncExternalStore } from "react";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { SwitchField } from "@/components/admin/form/switch-field";
import { MediaField, type MediaValue } from "@/components/admin/media/media-picker";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toFa } from "@/lib/format";

export type SeoValues = {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  ogImage: MediaValue;
  noindex: boolean;
};

const noop = () => () => {};

function Counter({ value, ideal }: { value: string; ideal: number }) {
  const n = value.length;
  return <span className={`text-[11px] tabular-nums ${n > ideal ? "text-amber-600" : "text-sage-900/40"}`}>{toFa(n)} / {toFa(ideal)}</span>;
}

/** SEO fields with a live search-result preview. */
export function SeoFields({
  values,
  onChange,
  fallbackTitle,
  fallbackDescription,
  path,
  errors = {},
}: {
  values: SeoValues;
  onChange: <K extends keyof SeoValues>(key: K, v: SeoValues[K]) => void;
  fallbackTitle: string;
  fallbackDescription: string;
  path: string;
  errors?: Record<string, string>;
}) {
  const title = values.seoTitle || fallbackTitle || "عنوان صفحه";
  const description = values.seoDescription || fallbackDescription || "توضیحات صفحه در نتایج جست‌وجو اینجا نمایش داده می‌شود.";
  const origin = useSyncExternalStore(noop, () => window.location.host, () => "");

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border border-sage-900/[0.08] bg-white p-4" aria-label="پیش‌نمایش در نتایج گوگل">
        <p className="mb-2 text-[11px] font-semibold text-sage-900/40">پیش‌نمایش در نتایج جست‌وجو</p>
        <p dir="ltr" className="truncate text-left text-xs text-sage-900/55">
          {origin}
          {decodeURI(path)}
        </p>
        <p className="mt-1 line-clamp-1 text-[17px] leading-7 text-[#1a0dab]">{title}</p>
        <p className="line-clamp-2 text-[13px] leading-6 text-sage-900/65">{description}</p>
      </div>

      <Field label="عنوان سئو" htmlFor="seo-title" error={errors.seoTitle} aside={<Counter value={values.seoTitle} ideal={60} />} hint="اگر خالی بماند از عنوان اصلی استفاده می‌شود.">
        <Input id="seo-title" value={values.seoTitle} maxLength={255} placeholder={fallbackTitle} onChange={(e) => onChange("seoTitle", e.target.value)} className={inputCls} />
      </Field>
      <Field label="توضیحات متا" htmlFor="seo-desc" error={errors.seoDescription} aside={<Counter value={values.seoDescription} ideal={160} />}>
        <Textarea id="seo-desc" value={values.seoDescription} maxLength={500} placeholder={fallbackDescription} onChange={(e) => onChange("seoDescription", e.target.value)} className={textareaCls} />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="کلمات کلیدی" htmlFor="seo-keywords" error={errors.seoKeywords} hint="با ویرگول جدا کنید.">
          <Input id="seo-keywords" value={values.seoKeywords} maxLength={500} onChange={(e) => onChange("seoKeywords", e.target.value)} className={inputCls} />
        </Field>
        <Field label="آدرس Canonical" htmlFor="seo-canonical" error={errors.canonicalUrl} hint="فقط در صورت نیاز؛ مثلاً محتوای تکراری.">
          <Input id="seo-canonical" dir="ltr" value={values.canonicalUrl} maxLength={500} placeholder="https://..." onChange={(e) => onChange("canonicalUrl", e.target.value)} className={inputCls} />
        </Field>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Field label="تصویر اشتراک‌گذاری (Open Graph)" error={errors.ogImageId} hint="اندازه‌ی پیشنهادی ۱۲۰۰×۶۳۰. در صورت خالی بودن، تصویر کاور استفاده می‌شود.">
          <MediaField value={values.ogImage} onChange={(v) => onChange("ogImage", v)} aspect="aspect-[1200/630]" label="انتخاب تصویر" />
        </Field>
        <SwitchField checked={values.noindex} onCheckedChange={(v) => onChange("noindex", v)} label="عدم ایندکس (noindex)" description="این صفحه در نتایج موتورهای جست‌وجو نمایش داده نشود." />
      </div>
    </div>
  );
}
