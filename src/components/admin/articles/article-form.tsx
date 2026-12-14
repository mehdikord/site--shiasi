"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Send } from "lucide-react";
import { RichEditor } from "@/components/admin/editor/rich-editor";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { JalaliDatePicker } from "@/components/admin/form/jalali-date-picker";
import { Section } from "@/components/admin/form/section";
import { SelectField } from "@/components/admin/form/select-field";
import { SeoFields } from "@/components/admin/form/seo-fields";
import { SlugInput } from "@/components/admin/form/slug-input";
import { SwitchField } from "@/components/admin/form/switch-field";
import { TagPicker } from "@/components/admin/form/tag-picker";
import { MediaField } from "@/components/admin/media/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { ArticleFormValues, ArticleInput } from "./types";

export function ArticleForm({
  initial,
  categories,
  tagSuggestions,
  saveAction,
}: {
  initial: ArticleFormValues;
  categories: { id: number; name: string }[];
  tagSuggestions: string[];
  saveAction: (input: ArticleInput) => Promise<ActionResult<{ id: number }>>;
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(v) !== baseline, [v, baseline]);
  const pendingStatus = useRef(v.status);

  const save = useAction(saveAction, {
    onSuccess: (data) => {
      setV((s) => ({ ...s, status: pendingStatus.current }));
      setBaseline(JSON.stringify({ ...v, status: pendingStatus.current }));
      if (!initial.id && data) router.replace(`/admins/articles/${data.id}`);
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

  const set = <K extends keyof ArticleFormValues>(k: K, value: ArticleFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  const submit = (status = v.status) => {
    pendingStatus.current = status;
    const { cover, ogImage, ...rest } = v;
    save.run({ ...rest, status, slug: slugTouched ? v.slug : slugify(v.title), slugAuto: !slugTouched, coverId: cover?.id ?? null, ogImageId: ogImage?.id ?? null });
  };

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

  const slugPreview = slugTouched ? v.slug : slugify(v.title);
  const published = v.status === "published";

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      <div className="flex min-w-0 flex-col gap-6">
        <Section title="محتوای مقاله" tour="articles-sec-main">
          <Field label="عنوان" htmlFor="a-title" required error={fe.title} tour="articles-field-title">
            <Input id="a-title" value={v.title} maxLength={255} onChange={(e) => set("title", e.target.value)} className={cn(inputCls, "h-12 text-lg font-bold")} aria-invalid={!!fe.title || undefined} />
          </Field>
          <Field label="نامک (آدرس مقاله)" htmlFor="a-slug" error={fe.slug} tour="articles-field-slug">
            <SlugInput id="a-slug" value={v.slug} onChange={(s) => set("slug", s)} source={v.title} touched={slugTouched} onTouchedChange={setSlugTouched} prefix="/blog/" invalid={!!fe.slug} />
          </Field>
          <Field label="متن مقاله" required error={fe.content} tour="articles-field-content">
            <RichEditor value={v.content} onChange={(html) => set("content", html)} minHeight={560} placeholder="نوشتن را شروع کنید… برای فهرست مطالب از تیتر ۲ و ۳ استفاده کنید." invalid={!!fe.content} />
          </Field>
          <Field
            tour="articles-field-excerpt"
            label="خلاصه"
            htmlFor="a-excerpt"
            required
            error={fe.excerpt}
            aside={<span className="text-[11px] text-sage-900/40 tabular-nums">{toFa(v.excerpt.length)} / {toFa(600)}</span>}
            hint="در کارت مقاله، صفحه‌ی بلاگ و اشتراک‌گذاری نمایش داده می‌شود."
          >
            <Textarea id="a-excerpt" value={v.excerpt} maxLength={600} onChange={(e) => set("excerpt", e.target.value)} className={textareaCls} aria-invalid={!!fe.excerpt || undefined} />
          </Field>
        </Section>

        <Section title="سئو" description="نمایش مقاله در موتورهای جست‌وجو و شبکه‌های اجتماعی." tour="articles-seo">
          <SeoFields values={v} onChange={(k, x) => set(k, x as never)} fallbackTitle={v.title} fallbackDescription={v.excerpt} path={`/blog/${slugPreview || "..."}`} errors={fe} />
        </Section>
      </div>

      <aside className="flex flex-col gap-6 xl:sticky xl:top-24">
        <Section title="انتشار">
          <div data-tour="articles-field-status" className="flex items-center justify-between rounded-xl bg-sage-50 px-4 py-3 text-sm">
            <span className="text-sage-900/60">وضعیت فعلی</span>
            <span className={cn("font-bold", published ? "text-emerald-700" : "text-sage-700")}>{published ? "منتشر شده" : "پیش‌نویس"}</span>
          </div>
          <Field label="تاریخ انتشار" error={fe.publishedAt} hint="خالی = زمان انتشار. تاریخ آینده = انتشار زمان‌بندی‌شده." tour="articles-field-published">
            <JalaliDatePicker value={v.publishedAt} onChange={(x) => set("publishedAt", x)} withTime />
          </Field>
          <SwitchField checked={v.isFeatured} onCheckedChange={(x) => set("isFeatured", x)} label="مقاله‌ی ویژه" description="در بالای صفحه‌ی بلاگ و صفحه‌ی اصلی نمایش داده شود." tour="articles-field-featured" />
          <div data-tour="articles-submit" className="flex flex-col gap-2">
            {published ? (
              <>
                <Button type="button" onClick={() => submit("published")} disabled={save.pending} className="h-11 rounded-xl bg-sage-800 hover:bg-sage-900">
                  {save.pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} به‌روزرسانی مقاله
                </Button>
                <Button type="button" variant="ghost" onClick={() => submit("draft")} disabled={save.pending} className="h-10 rounded-xl text-sage-700">
                  بازگرداندن به پیش‌نویس
                </Button>
              </>
            ) : (
              <>
                <Button type="button" onClick={() => submit("published")} disabled={save.pending} className="h-11 rounded-xl bg-sage-800 hover:bg-sage-900">
                  {save.pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} انتشار مقاله
                </Button>
                <Button type="button" variant="outline" onClick={() => submit("draft")} disabled={save.pending} className="h-10 rounded-xl border-sage-900/10">
                  <Save className="size-4" /> ذخیره‌ی پیش‌نویس
                </Button>
              </>
            )}
          </div>
          <p className="-mt-2 text-center text-[11px] text-sage-900/45">{dirty ? "تغییرات ذخیره‌نشده دارید" : "همه‌ی تغییرات ذخیره شده است"} · Ctrl + S</p>
        </Section>

        <Section title="دسته‌بندی و برچسب‌ها">
          <Field label="دسته‌بندی" htmlFor="a-cat" required error={fe.categoryId} tour="articles-field-category">
            <SelectField
              id="a-cat"
              value={v.categoryId ? String(v.categoryId) : null}
              onChange={(x) => set("categoryId", Number(x))}
              options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
              placeholder={categories.length ? "انتخاب دسته‌بندی" : "ابتدا دسته‌بندی بسازید"}
              invalid={!!fe.categoryId}
            />
          </Field>
          <Field label="برچسب‌ها" error={fe.tags} hint="Enter یا ویرگول برای افزودن؛ برچسب جدید هنگام ذخیره ساخته می‌شود." tour="articles-field-tags">
            <TagPicker value={v.tags} onChange={(x) => set("tags", x)} suggestions={tagSuggestions} />
          </Field>
          <Field label="نویسنده" htmlFor="a-author" required error={fe.authorName} tour="articles-field-author">
            <Input id="a-author" value={v.authorName} maxLength={100} onChange={(e) => set("authorName", e.target.value)} className={inputCls} />
          </Field>
        </Section>

        <Section title="تصویر شاخص" description="نسبت پیشنهادی ۱۶:۹ (مثلاً ۱۶۰۰×۹۰۰)." tour="articles-field-cover">
          <MediaField value={v.cover} onChange={(x) => set("cover", x)} aspect="aspect-video" invalid={!!fe.coverId} />
        </Section>
      </aside>
    </form>
  );
}
