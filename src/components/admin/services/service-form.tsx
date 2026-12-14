"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { ListInput } from "@/components/admin/form/list-input";
import { SelectField } from "@/components/admin/form/select-field";
import { SlugInput } from "@/components/admin/form/slug-input";
import { SwitchField } from "@/components/admin/form/switch-field";
import { MediaField } from "@/components/admin/media/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { serviceIconLabel } from "@/lib/labels";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { ServiceCta, ServiceFormValues, ServiceIcon, ServiceInput } from "./types";

export function ServiceForm({
  initial,
  saveAction,
}: {
  initial: ServiceFormValues;
  saveAction: (input: ServiceInput) => Promise<ActionResult<{ id: number }>>;
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(v) !== baseline, [v, baseline]);

  const save = useAction(saveAction, {
    onSuccess: (data) => {
      setBaseline(JSON.stringify(v));
      if (!initial.id && data) router.replace(`/admins/services/${data.id}`);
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

  const set = <K extends keyof ServiceFormValues>(k: K, value: ServiceFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  const submit = () => {
    const { image, ...rest } = v;
    save.run({
      ...rest,
      sortOrder: Number(rest.sortOrder) || 0,
      slug: slugTouched ? v.slug : slugify(v.title),
      slugAuto: !slugTouched,
      imageId: image?.id ?? null,
    });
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
        <Section title="اطلاعات اصلی" tour="services-sec-main">
          <Field label="عنوان خدمت" htmlFor="s-title" required error={fe.title} tour="services-field-title">
            <Input id="s-title" value={v.title} maxLength={150} onChange={(e) => set("title", e.target.value)} className={cn(inputCls, "h-11 text-base font-semibold")} aria-invalid={!!fe.title || undefined} />
          </Field>
          <Field label="نامک (آدرس)" htmlFor="s-slug" error={fe.slug} tour="services-field-slug">
            <SlugInput id="s-slug" value={v.slug} onChange={(s) => set("slug", s)} source={v.title} touched={slugTouched} onTouchedChange={setSlugTouched} prefix="/services#" invalid={!!fe.slug} />
          </Field>
          <Field
            tour="services-field-short"
            label="توضیح کوتاه"
            htmlFor="s-short"
            required
            error={fe.shortDescription}
            aside={<span className="text-[11px] text-sage-900/40 tabular-nums">{toFa(v.shortDescription.length)} / {toFa(500)}</span>}
            hint="در کارت خدمت در صفحه‌ی اصلی نمایش داده می‌شود."
          >
            <Textarea id="s-short" value={v.shortDescription} maxLength={500} onChange={(e) => set("shortDescription", e.target.value)} className={textareaCls} aria-invalid={!!fe.shortDescription || undefined} />
          </Field>
          <Field label="توضیحات کامل" htmlFor="s-desc" required error={fe.description} hint="در صفحه‌ی خدمات نمایش داده می‌شود." tour="services-field-desc">
            <Textarea id="s-desc" value={v.description} maxLength={20000} onChange={(e) => set("description", e.target.value)} className={cn(textareaCls, "min-h-44")} aria-invalid={!!fe.description || undefined} />
          </Field>
        </Section>

        <Section title="ویژگی‌ها" description="مواردی که در فهرست تیک‌دار این خدمت نمایش داده می‌شوند." tour="services-field-features">
          <ListInput value={v.features} onChange={(x) => set("features", x)} max={20} maxLength={200} invalid={!!fe.features} />
          {fe.features && <p className="text-xs text-destructive">{fe.features}</p>}
        </Section>
      </div>

      <aside className="flex flex-col gap-6 xl:sticky xl:top-24">
        <Section title="انتشار">
          <SwitchField checked={v.isActive} onCheckedChange={(x) => set("isActive", x)} label="فعال" description="این خدمت در سایت نمایش داده شود." tour="services-field-active" />
          <Field label="ترتیب نمایش" htmlFor="s-sort" error={fe.sortOrder} hint="عدد کوچک‌تر، زودتر نمایش داده می‌شود." tour="services-field-sort">
            <Input id="s-sort" type="number" inputMode="numeric" min={0} dir="ltr" value={v.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className={inputCls} />
          </Field>
          <div data-tour="services-submit" className="flex flex-col gap-2">
            <Button type="submit" disabled={save.pending} className="h-11 w-full rounded-xl bg-sage-800 text-[15px] hover:bg-sage-900">
              {save.pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {initial.id ? "ذخیره‌ی تغییرات" : "ایجاد خدمت"}
            </Button>
            <p className="-mt-2 text-center text-[11px] text-sage-900/45">
              {dirty ? "تغییرات ذخیره‌نشده دارید" : "همه‌ی تغییرات ذخیره شده است"} · Ctrl + S
            </p>
          </div>
        </Section>

        <Section title="نحوه‌ی ارائه">
          <SwitchField checked={v.inPerson} onCheckedChange={(x) => set("inPerson", x)} label="حضوری" description="در مطب ارائه می‌شود." tour="services-field-inperson" />
          <SwitchField checked={v.online} onCheckedChange={(x) => set("online", x)} label="آنلاین" description="به‌صورت تماس تصویری ارائه می‌شود." tour="services-field-online" />
          {fe.online && <p className="text-xs text-destructive">{fe.online}</p>}
          <Field label="مدت هر جلسه" htmlFor="s-duration" error={fe.duration} hint="مثلاً «۵۰ دقیقه»" tour="services-field-duration">
            <Input id="s-duration" value={v.duration} maxLength={50} onChange={(e) => set("duration", e.target.value)} className={inputCls} />
          </Field>
          <Field label="دکمه‌ی اصلی به" htmlFor="s-cta" tour="services-field-cta">
            <SelectField
              id="s-cta"
              value={v.ctaTarget}
              onChange={(x) => set("ctaTarget", x as ServiceCta)}
              options={[
                { value: "booking", label: "رزرو نوبت مشاوره" },
                { value: "courses", label: "صفحه‌ی دوره‌ها" },
              ]}
            />
          </Field>
        </Section>

        <Section title="آیکن و تصویر">
          <Field label="آیکن" htmlFor="s-icon" error={fe.icon} tour="services-field-icon">
            <SelectField id="s-icon" value={v.icon} onChange={(x) => set("icon", x as ServiceIcon)} options={Object.entries(serviceIconLabel).map(([value, label]) => ({ value, label }))} />
          </Field>
          <Field label="تصویر" error={fe.imageId} hint="نسبت پیشنهادی ۴:۳." tour="services-field-image">
            <MediaField value={v.image} onChange={(x) => set("image", x)} aspect="aspect-[4/3]" invalid={!!fe.imageId} />
          </Field>
        </Section>
      </aside>
    </form>
  );
}

function Section({ title, description, children, tour }: { title: string; description?: string; children: ReactNode; tour?: string }) {
  return (
    <section data-tour={tour} className="rounded-2xl bg-white shadow-[0_1px_2px_rgba(30,60,55,0.04)] ring-1 ring-sage-900/[0.07]">
      <header className="border-b border-sage-900/[0.06] px-5 py-4">
        <h2 className="text-[15px] font-bold text-sage-950">{title}</h2>
        {description && <p className="mt-1 text-xs leading-6 text-sage-900/55">{description}</p>}
      </header>
      <div className="flex flex-col gap-5 p-5">{children}</div>
    </section>
  );
}
