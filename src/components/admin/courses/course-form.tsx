"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { RichEditor } from "@/components/admin/editor/rich-editor";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { Section } from "@/components/admin/form/section";
import { JalaliDatePicker } from "@/components/admin/form/jalali-date-picker";
import { ListInput } from "@/components/admin/form/list-input";
import { PriceInput } from "@/components/admin/form/price-input";
import { SelectField } from "@/components/admin/form/select-field";
import { SeoFields } from "@/components/admin/form/seo-fields";
import { SlugInput } from "@/components/admin/form/slug-input";
import { SwitchField } from "@/components/admin/form/switch-field";
import { MediaField } from "@/components/admin/media/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { discountPercent, formatPrice, toFa } from "@/lib/format";
import { courseFormatLabel, courseLevelLabel } from "@/lib/labels";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { CategoryOption, CourseFormValues, CourseInput } from "./types";

export function CourseForm({
  initial,
  categories,
  saveAction,
}: {
  initial: CourseFormValues;
  categories: CategoryOption[];
  saveAction: (input: CourseInput) => Promise<ActionResult<{ id: number }>>;
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(v) !== baseline, [v, baseline]);

  const save = useAction(saveAction, {
    onSuccess: (data) => {
      setBaseline(JSON.stringify(v));
      if (!initial.id && data) router.replace(`/admins/courses/${data.id}?tab=curriculum`);
    },
  });
  const fe = save.fieldErrors;

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = <K extends keyof CourseFormValues>(k: K, value: CourseFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  const submit = () => {
    const { cover, previewVideo, ogImage, ...rest } = v;
    save.run({
      ...rest,
      slug: slugTouched ? v.slug : slugify(v.title),
      slugAuto: !slugTouched,
      coverId: cover?.id ?? null,
      previewVideoId: previewVideo?.id ?? null,
      ogImageId: ogImage?.id ?? null,
    });
  };

  // Ctrl/Cmd + S saves.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        submitRef.current();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const discount = v.price && v.salePrice ? discountPercent(v.price, v.salePrice) : 0;
  const slugPreview = slugTouched ? v.slug : slugify(v.title);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex flex-col gap-6"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* ── Main column ── */}
        <div className="flex min-w-0 flex-col gap-6">
          <Section title="اطلاعات اصلی" tour="courses-sec-main">
            <Field label="عنوان دوره" htmlFor="c-title" required error={fe.title} tour="courses-field-title">
              <Input id="c-title" value={v.title} maxLength={255} onChange={(e) => set("title", e.target.value)} className={cn(inputCls, "h-11 text-base font-semibold")} aria-invalid={!!fe.title || undefined} />
            </Field>
            <Field label="نامک (آدرس دوره)" htmlFor="c-slug" error={fe.slug} tour="courses-field-slug">
              <SlugInput id="c-slug" value={v.slug} onChange={(s) => set("slug", s)} source={v.title} touched={slugTouched} onTouchedChange={setSlugTouched} prefix="/courses/" invalid={!!fe.slug} />
            </Field>
            <Field
              tour="courses-field-short"
              label="توضیح کوتاه"
              htmlFor="c-short"
              required
              error={fe.shortDescription}
              aside={<span className="text-[11px] text-sage-900/40 tabular-nums">{toFa(v.shortDescription.length)} / {toFa(500)}</span>}
              hint="در کارت دوره و بالای صفحه‌ی دوره نمایش داده می‌شود."
            >
              <Textarea id="c-short" value={v.shortDescription} maxLength={500} onChange={(e) => set("shortDescription", e.target.value)} className={textareaCls} aria-invalid={!!fe.shortDescription || undefined} />
            </Field>
          </Section>

          <Section title="توضیحات کامل دوره" description="از تیترها برای ساختاردهی استفاده کنید؛ تصویر، ویدیو، جدول و لینک هم پشتیبانی می‌شود." tour="courses-sec-desc">
            <Field tour="courses-field-desc">
              <RichEditor value={v.description} onChange={(html) => set("description", html)} placeholder="درباره‌ی دوره، سرفصل‌ها، روش برگزاری و ... بنویسید" invalid={!!fe.description} />
            </Field>
            {fe.description && <p className="text-xs text-destructive">{fe.description}</p>}
          </Section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Section title="در این دوره یاد می‌گیرید" tour="courses-field-outcomes">
              <ListInput value={v.outcomes} onChange={(x) => set("outcomes", x)} invalid={!!fe.outcomes} />
              {fe.outcomes && <p className="text-xs text-destructive">{fe.outcomes}</p>}
            </Section>
            <Section title="این دوره مناسب چه کسانی است؟" tour="courses-field-audience">
              <ListInput value={v.audience} onChange={(x) => set("audience", x)} invalid={!!fe.audience} />
              {fe.audience && <p className="text-xs text-destructive">{fe.audience}</p>}
            </Section>
          </div>

          <Section title="سئو" description="تنظیمات نمایش این دوره در موتورهای جست‌وجو و شبکه‌های اجتماعی." tour="courses-seo">
            <SeoFields
              values={v}
              onChange={(k, x) => set(k, x as never)}
              fallbackTitle={v.title}
              fallbackDescription={v.shortDescription}
              path={`/courses/${slugPreview || "..."}`}
              errors={fe}
            />
          </Section>
        </div>

        {/* ── Sidebar ── */}
        <aside className="flex flex-col gap-6 xl:sticky xl:top-24">
          <Section title="انتشار">
            <SwitchField checked={v.isActive} onCheckedChange={(x) => set("isActive", x)} label="فعال و قابل مشاهده" description="دوره در سایت نمایش داده و قابل خرید باشد." tour="courses-field-active" />
            <SwitchField checked={v.isFeatured} onCheckedChange={(x) => set("isFeatured", x)} label="دوره‌ی ویژه" description="در صفحه‌ی اصلی و ابتدای لیست نمایش داده شود." tour="courses-field-featured" />
            <Field label="تاریخ انتشار" error={fe.publishedAt} hint="خالی = هنگام فعال‌سازی ثبت می‌شود. تاریخ آینده = انتشار زمان‌بندی‌شده." tour="courses-field-published">
              <JalaliDatePicker value={v.publishedAt} onChange={(x) => set("publishedAt", x)} withTime />
            </Field>
            <div data-tour="courses-submit" className="flex flex-col gap-2">
              <Button type="submit" disabled={save.pending} className="h-11 w-full rounded-xl bg-sage-800 text-[15px] hover:bg-sage-900">
                {save.pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {initial.id ? "ذخیره‌ی تغییرات" : "ایجاد دوره"}
              </Button>
              <p className="-mt-2 text-center text-[11px] text-sage-900/45">
                {dirty ? "تغییرات ذخیره‌نشده دارید" : "همه‌ی تغییرات ذخیره شده است"} · Ctrl + S
              </p>
            </div>
          </Section>

          <Section title="دسته‌بندی و نوع دوره">
            <Field label="دسته‌بندی" htmlFor="c-cat" required error={fe.categoryId} tour="courses-field-category">
              <SelectField
                id="c-cat"
                value={v.categoryId ? String(v.categoryId) : null}
                onChange={(x) => set("categoryId", Number(x))}
                options={categories.map((c) => ({ value: String(c.id), label: c.name, hint: c.isActive ? undefined : "(غیرفعال)" }))}
                placeholder={categories.length ? "انتخاب دسته‌بندی" : "ابتدا دسته‌بندی بسازید"}
                invalid={!!fe.categoryId}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="سطح" htmlFor="c-level" tour="courses-field-level">
                <SelectField id="c-level" value={v.level} onChange={(x) => set("level", x as CourseFormValues["level"])} options={Object.entries(courseLevelLabel).map(([value, label]) => ({ value, label }))} />
              </Field>
              <Field label="نوع برگزاری" htmlFor="c-format">
                <SelectField id="c-format" value={v.format} onChange={(x) => set("format", x as CourseFormValues["format"])} options={Object.entries(courseFormatLabel).map(([value, label]) => ({ value, label }))} />
              </Field>
            </div>
          </Section>

          <Section title="قیمت">
            <Field label="قیمت اصلی" htmlFor="c-price" required error={fe.price} hint={v.price === 0 ? "دوره رایگان است." : undefined} tour="courses-field-price">
              <PriceInput id="c-price" value={v.price} onChange={(x) => set("price", x)} invalid={!!fe.price} />
            </Field>
            <Field label="قیمت با تخفیف" htmlFor="c-sale" error={fe.salePrice} hint="خالی = بدون تخفیف" tour="courses-field-sale">
              <PriceInput id="c-sale" value={v.salePrice} onChange={(x) => set("salePrice", x)} invalid={!!fe.salePrice} placeholder="—" />
            </Field>
            {v.price != null && v.price > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-sage-50 px-4 py-3 text-sm">
                <span className="text-sage-900/60">مبلغ پرداختی</span>
                <span className="flex items-center gap-2 font-bold text-sage-950">
                  {discount > 0 && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] text-rose-700">٪{toFa(discount)}</span>}
                  {formatPrice(v.salePrice && v.salePrice < v.price ? v.salePrice : v.price)}
                </span>
              </div>
            )}
          </Section>

          <Section title="تصویر کاور" description="نسبت پیشنهادی ۱۶:۱۰ (مثلاً ۱۶۰۰×۱۰۰۰)." tour="courses-field-cover">
            <MediaField value={v.cover} onChange={(x) => set("cover", x)} aspect="aspect-[16/10]" invalid={!!fe.coverId} />
            {fe.coverId && <p className="text-xs text-destructive">{fe.coverId}</p>}
          </Section>

          <Section title="ویدیوی معرفی" description="ویدیوی کوتاه و عمومی برای معرفی دوره (از رسانه)." tour="courses-field-video">
            <MediaField value={v.previewVideo} onChange={(x) => set("previewVideo", x)} accept={["video"]} label="انتخاب ویدیو" invalid={!!fe.previewVideoId} />
            {fe.previewVideoId && <p className="text-xs text-destructive">{fe.previewVideoId}</p>}
          </Section>
        </aside>
      </div>
    </form>
  );
}
