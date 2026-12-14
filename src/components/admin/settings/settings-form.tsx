"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Clock, Download, Link2, Loader2, Plus, Save, ShieldCheck, Trash2, X } from "lucide-react";
import { ChipsInput } from "@/components/admin/form/chips-input";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { SwitchField } from "@/components/admin/form/switch-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult, FieldErrors } from "@/lib/action";
import { toFa } from "@/lib/format";
import { toLatinDigits } from "@/lib/phone";
import type { Settings, SettingsGroup } from "@/lib/settings-schema";
import { cn } from "@/lib/utils";

type SaveFn = <K extends SettingsGroup>(group: K, value: Settings[K]) => Promise<ActionResult>;

/** One settings group form (the active tab). */
export function SettingsForm<K extends SettingsGroup>({ group, initial, saveAction }: { group: K; initial: Settings[K]; saveAction: SaveFn }) {
  const [value, setValue] = useState<Settings[K]>(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(value) !== baseline, [value, baseline]);
  const save = useAction((v: Settings[K]) => saveAction(group, v), {
    onSuccess: () => setBaseline(JSON.stringify(value)),
  });

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const props = { value, onChange: setValue, errors: save.fieldErrors } as never;
  const body: Record<SettingsGroup, ReactNode> = {
    general: <GeneralFields {...(props as GroupProps<"general">)} />,
    contact: <ContactFields {...(props as GroupProps<"contact">)} />,
    socials: <SocialsFields {...(props as GroupProps<"socials">)} />,
    about: <AboutFields {...(props as GroupProps<"about">)} />,
    seo: <SeoFields {...(props as GroupProps<"seo">)} />,
    downloads: <DownloadsFields {...(props as GroupProps<"downloads">)} />,
    booking: <BookingFields {...(props as GroupProps<"booking">)} />,
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save.run(value);
      }}
      className="flex flex-col"
    >
      <div className="flex flex-col gap-6 p-5 md:p-6">{body[group]}</div>
      <div className="sticky bottom-0 flex items-center gap-3 rounded-b-2xl border-t border-sage-900/[0.06] bg-white/90 px-5 py-4 backdrop-blur md:px-6">
        <Button type="submit" disabled={save.pending || !dirty} className="h-10 min-w-32 rounded-xl bg-sage-800 hover:bg-sage-900">
          {save.pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          ذخیره‌ی تنظیمات
        </Button>
        {dirty && (
          <Button type="button" variant="ghost" className="h-10 rounded-xl text-sage-700" onClick={() => setValue(JSON.parse(baseline))}>
            بازگردانی تغییرات
          </Button>
        )}
        <span className={cn("ms-auto text-xs", dirty ? "text-amber-600" : "text-sage-900/45")}>{dirty ? "تغییرات ذخیره‌نشده دارید" : "همه‌چیز ذخیره شده است"}</span>
      </div>
    </form>
  );
}

type GroupProps<K extends SettingsGroup> = { value: Settings[K]; onChange: (v: Settings[K]) => void; errors: FieldErrors };

function useSet<K extends SettingsGroup>({ value, onChange }: GroupProps<K>) {
  return <F extends keyof Settings[K]>(k: F, v: Settings[K][F]) => onChange({ ...value, [k]: v });
}

function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-4">
        <span className="block text-[15px] font-bold text-sage-950">{title}</span>
        {description && <span className="mt-1 block text-xs leading-6 text-sage-900/55">{description}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

const ltr = cn(inputCls, "text-left");

// ── General ──────────────────────────────────────────────────────────────

function GeneralFields(p: GroupProps<"general">) {
  const set = useSet(p);
  const { value: v, errors: e } = p;
  return (
    <>
      <Group title="هویت سایت" description="نام و عنوانی که در سربرگ، پاورقی، عنوان مرورگر و نتایج جست‌وجو دیده می‌شود.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="نام سایت" htmlFor="g-name" required error={e.siteName} tour="settings-field-site-name">
            <Input id="g-name" value={v.siteName} maxLength={100} onChange={(x) => set("siteName", x.target.value)} className={inputCls} />
          </Field>
          <Field label="نام لاتین" htmlFor="g-latin" error={e.latinName}>
            <Input id="g-latin" dir="ltr" value={v.latinName} maxLength={100} onChange={(x) => set("latinName", x.target.value)} className={ltr} />
          </Field>
          <Field label="برند (لوگوتایپ)" htmlFor="g-brand" error={e.brand}>
            <Input id="g-brand" dir="ltr" value={v.brand} maxLength={50} onChange={(x) => set("brand", x.target.value)} className={ltr} />
          </Field>
          <Field label="عنوان تخصصی" htmlFor="g-title" error={e.siteTitle}>
            <Input id="g-title" value={v.siteTitle} maxLength={150} onChange={(x) => set("siteTitle", x.target.value)} className={inputCls} />
          </Field>
        </div>
        <Field label="شعار" htmlFor="g-slogan" error={e.slogan}>
          <Input id="g-slogan" value={v.slogan} maxLength={200} onChange={(x) => set("slogan", x.target.value)} className={inputCls} />
        </Field>
        <Field label="توضیح کوتاه سایت" htmlFor="g-desc" error={e.description} hint="توضیحات متای صفحه‌ی اصلی و پاورقی سایت." tour="settings-field-description">
          <Textarea id="g-desc" value={v.description} maxLength={500} onChange={(x) => set("description", x.target.value)} className={textareaCls} />
        </Field>
      </Group>
      <hr className="border-sage-900/[0.06]" />
      <Group title="مدرس دوره‌ها" description="در صفحه‌ی هر دوره، بخش «درباره‌ی مدرس» نمایش داده می‌شود.">
        <Field label="نام مدرس" htmlFor="g-inst" error={e.instructorName}>
          <Input id="g-inst" value={v.instructorName} maxLength={100} onChange={(x) => set("instructorName", x.target.value)} className={inputCls} />
        </Field>
        <Field label="معرفی کوتاه مدرس" htmlFor="g-inst-bio" error={e.instructorBio}>
          <Textarea id="g-inst-bio" value={v.instructorBio} maxLength={600} onChange={(x) => set("instructorBio", x.target.value)} className={textareaCls} />
        </Field>
      </Group>
    </>
  );
}

// ── Contact ──────────────────────────────────────────────────────────────

function telHref(display: string) {
  const d = toLatinDigits(display).replace(/[^\d+]/g, "");
  if (!d) return "";
  if (d.startsWith("+")) return `tel:${d}`;
  if (d.startsWith("0")) return `tel:+98${d.slice(1)}`;
  return `tel:${d}`;
}

function ContactFields(p: GroupProps<"contact">) {
  const set = useSet(p);
  const { value: v, errors: e } = p;
  const setHour = (i: number, k: "day" | "time", x: string) => set("hours", v.hours.map((h, j) => (j === i ? { ...h, [k]: x } : h)));

  return (
    <>
      <Group title="راه‌های تماس" description="لینک تماس (tel:) به‌صورت خودکار از شماره ساخته می‌شود.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="تلفن ثابت" htmlFor="c-phone" error={e.phone ?? e.phoneHref} hint={v.phoneHref || undefined} tour="settings-field-phone">
            <Input
              id="c-phone"
              value={v.phone}
              maxLength={30}
              onChange={(x) => p.onChange({ ...v, phone: x.target.value, phoneHref: telHref(x.target.value) })}
              className={inputCls}
            />
          </Field>
          <Field label="موبایل" htmlFor="c-mobile" error={e.mobile ?? e.mobileHref} hint={v.mobileHref || undefined}>
            <Input
              id="c-mobile"
              value={v.mobile}
              maxLength={30}
              onChange={(x) => p.onChange({ ...v, mobile: x.target.value, mobileHref: telHref(x.target.value) })}
              className={inputCls}
            />
          </Field>
          <Field label="لینک واتس‌اپ" htmlFor="c-wa" error={e.whatsappHref} hint="مثال: https://wa.me/98912xxxxxxx">
            <Input id="c-wa" dir="ltr" value={v.whatsappHref} maxLength={200} onChange={(x) => set("whatsappHref", x.target.value.trim())} className={ltr} placeholder="https://wa.me/..." />
          </Field>
          <Field label="ایمیل" htmlFor="c-email" error={e.email} tour="settings-field-email">
            <Input id="c-email" dir="ltr" type="email" value={v.email} maxLength={150} onChange={(x) => set("email", x.target.value.trim())} className={ltr} />
          </Field>
        </div>
      </Group>
      <hr className="border-sage-900/[0.06]" />
      <Group title="آدرس مطب">
        <Field label="آدرس" htmlFor="c-addr" error={e.address} tour="settings-field-address">
          <Textarea id="c-addr" value={v.address} maxLength={400} onChange={(x) => set("address", x.target.value)} className={cn(textareaCls, "min-h-20")} />
        </Field>
        <Field label="توضیح دسترسی" htmlFor="c-addr-note" error={e.addressNote}>
          <Input id="c-addr-note" value={v.addressNote} maxLength={300} onChange={(x) => set("addressNote", x.target.value)} className={inputCls} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="عرض جغرافیایی (Latitude)" htmlFor="c-lat" error={e.mapLat}>
            <Input id="c-lat" dir="ltr" inputMode="decimal" value={String(v.mapLat)} onChange={(x) => set("mapLat", toLatinDigits(x.target.value) as unknown as number)} className={ltr} />
          </Field>
          <Field label="طول جغرافیایی (Longitude)" htmlFor="c-lng" error={e.mapLng} hint="از Google Maps یا نشان: روی مکان کلیک راست کنید و مختصات را کپی کنید.">
            <Input id="c-lng" dir="ltr" inputMode="decimal" value={String(v.mapLng)} onChange={(x) => set("mapLng", toLatinDigits(x.target.value) as unknown as number)} className={ltr} />
          </Field>
        </div>
      </Group>
      <hr className="border-sage-900/[0.06]" />
      <Group title="ساعات کاری">
        <div className="flex flex-col gap-2">
          {v.hours.map((h, i) => (
            <div key={i} className="flex items-start gap-2">
              <Input value={h.day} maxLength={60} placeholder="روزها (مثلاً شنبه تا چهارشنبه)" onChange={(x) => setHour(i, "day", x.target.value)} className={inputCls} aria-label="روز" aria-invalid={!!e[`hours.${i}.day`] || undefined} />
              <Input value={h.time} maxLength={60} placeholder="ساعت (مثلاً ۱۰ تا ۲۰ یا تعطیل)" onChange={(x) => setHour(i, "time", x.target.value)} className={inputCls} aria-label="ساعت" aria-invalid={!!e[`hours.${i}.time`] || undefined} />
              <Button type="button" size="icon" variant="ghost" className="size-10 shrink-0 rounded-xl text-rose-600 hover:bg-rose-50" onClick={() => set("hours", v.hours.filter((_, j) => j !== i))} aria-label="حذف ردیف">
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          {v.hours.length < 10 && (
            <Button type="button" variant="outline" className="h-10 w-fit rounded-xl border-dashed" onClick={() => set("hours", [...v.hours, { day: "", time: "" }])}>
              <Plus className="size-4" /> افزودن ردیف
            </Button>
          )}
          {Object.keys(e).some((k) => k.startsWith("hours")) && <p className="text-xs text-destructive">روز و ساعت همه‌ی ردیف‌ها را کامل کنید.</p>}
        </div>
      </Group>
    </>
  );
}

// ── Socials ──────────────────────────────────────────────────────────────

function SocialsFields(p: GroupProps<"socials">) {
  const { value: v, errors: e } = p;
  const setItem = (i: number, patch: Partial<Settings["socials"]["items"][number]>) => p.onChange({ items: v.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  return (
    <Group title="شبکه‌های اجتماعی" description="شبکه‌های فعال در پاورقی و صفحه‌ی تماس نمایش داده می‌شوند.">
      <div data-tour="settings-social-items" className="flex flex-col gap-3">
        {v.items.map((it, i) => (
          <div key={it.key} className={cn("rounded-xl border p-4 transition", it.enabled ? "border-sage-900/[0.1] bg-white" : "border-sage-900/[0.06] bg-sage-50/50")}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-bold text-sage-950">
                <Link2 className="size-4 text-sage-500" />
                {it.name || it.key}
                <span dir="ltr" className="text-xs font-normal text-sage-900/40">
                  {it.key}
                </span>
              </span>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-sage-900/60">
                نمایش در سایت
                <Switch checked={it.enabled} onCheckedChange={(x) => setItem(i, { enabled: x })} className="data-checked:bg-sage-600" />
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_2fr]">
              <Input value={it.name} maxLength={40} placeholder="نام نمایشی" onChange={(x) => setItem(i, { name: x.target.value })} className={inputCls} aria-label="نام نمایشی" />
              <Input dir="ltr" value={it.handle} maxLength={80} placeholder="@handle" onChange={(x) => setItem(i, { handle: x.target.value })} className={ltr} aria-label="شناسه" />
              <Input
                dir="ltr"
                value={it.href}
                maxLength={300}
                placeholder="https://..."
                onChange={(x) => setItem(i, { href: x.target.value.trim() })}
                className={ltr}
                aria-label="لینک"
                aria-invalid={!!e[`items.${i}.href`] || undefined}
              />
            </div>
            {e[`items.${i}.href`] && <p className="mt-2 text-xs text-destructive">{e[`items.${i}.href`]}</p>}
          </div>
        ))}
      </div>
    </Group>
  );
}

// ── About ────────────────────────────────────────────────────────────────

function AboutFields(p: GroupProps<"about">) {
  const set = useSet(p);
  const { value: v, errors: e } = p;
  return (
    <Group title="درباره‌ی من" description="محتوای صفحه‌ی «درباره» و بخش معرفی صفحه‌ی اصلی. سوابق تحصیلی و افتخارات در بخش «رزومه» مدیریت می‌شوند.">
      <Field label="زندگی‌نامه" htmlFor="a-bio" error={e.bio} hint="هر پاراگراف را با یک خط خالی از پاراگراف بعدی جدا کنید." tour="settings-field-bio" aside={<span className="text-[11px] text-sage-900/40 tabular-nums">{toFa(v.bio.length)} / {toFa(5000)}</span>}>
        <Textarea id="a-bio" value={v.bio} maxLength={5000} onChange={(x) => set("bio", x.target.value)} className={cn(textareaCls, "min-h-64")} />
      </Field>
      <div className="grid gap-5 md:grid-cols-[200px_1fr]">
        <Field label="شماره نظام روانشناسی" htmlFor="a-license" error={e.licenseNumber}>
          <Input id="a-license" value={v.licenseNumber} maxLength={40} onChange={(x) => set("licenseNumber", x.target.value)} className={inputCls} />
        </Field>
        <Field label="رویکردهای درمانی" error={e.approaches} hint="هر رویکرد را بنویسید و Enter بزنید." tour="settings-field-approaches">
          <ChipsInput value={v.approaches} onChange={(x) => set("approaches", x)} max={20} maxLength={60} />
        </Field>
      </div>
      <Field label="نقل‌قول" htmlFor="a-quote" error={e.quote}>
        <Textarea id="a-quote" value={v.quote} maxLength={500} onChange={(x) => set("quote", x.target.value)} className={cn(textareaCls, "min-h-20")} />
      </Field>
    </Group>
  );
}

// ── SEO ──────────────────────────────────────────────────────────────────

function SeoFields(p: GroupProps<"seo">) {
  const set = useSet(p);
  const { value: v, errors: e } = p;
  const example = (v.titleTemplate || "%s").replace("%s", "دوره‌ی درمان شناختی‌رفتاری");
  return (
    <Group title="سئوی عمومی" description="تنظیمات پیش‌فرض برای همه‌ی صفحات. هر دوره و مقاله سئوی اختصاصی خود را هم دارد.">
      <Field
        label="قالب عنوان صفحات"
        htmlFor="s-tpl"
        error={e.titleTemplate}
        tour="settings-field-title-template"
        hint={
          <>
            ‎<span dir="ltr">%s</span> با عنوان هر صفحه جایگزین می‌شود. نمونه: <span className="text-sage-800">{example}</span>
          </>
        }
      >
        <Input id="s-tpl" value={v.titleTemplate} maxLength={60} onChange={(x) => set("titleTemplate", x.target.value)} className={inputCls} />
      </Field>
      {v.titleTemplate && !v.titleTemplate.includes("%s") && <p className="-mt-3 text-xs text-amber-600">قالب باید شامل %s باشد تا عنوان صفحه در آن قرار بگیرد.</p>}
      <Field label="کلمات کلیدی پیش‌فرض" error={e.keywords}>
        <ChipsInput value={v.keywords} onChange={(x) => set("keywords", x)} max={30} maxLength={60} />
      </Field>
    </Group>
  );
}

// ── Downloads ────────────────────────────────────────────────────────────

function DownloadsFields(p: GroupProps<"downloads">) {
  const set = useSet(p);
  const { value: v, errors: e } = p;
  const modes = [
    {
      value: "proxy" as const,
      title: "عبور از سرور سایت (پیشنهادی)",
      body: "فایل از طریق سرور سایت به خریدار منتقل می‌شود؛ آدرس واقعی فضای ذخیره‌سازی هرگز فاش نمی‌شود و اعتبار لینک در هر درخواست دوباره بررسی می‌شود.",
    },
    {
      value: "redirect" as const,
      title: "هدایت به لینک امضاشده‌ی موقت",
      body: "پس از بررسی، خریدار به یک لینک امضاشده‌ی بسیار کوتاه‌مدت فضای ابری هدایت می‌شود. پهنای باند سرور مصرف نمی‌شود، اما کنترل کمتری روی دانلود دارید.",
    },
  ];
  return (
    <>
      <div className="flex items-start gap-3 rounded-xl bg-sage-50 p-4 ring-1 ring-sage-900/[0.05]">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-sage-700" />
        <p className="text-xs leading-6 text-sage-900/70">
          ویدیوهای دوره‌ها در فضای خصوصی نگهداری می‌شوند و هیچ آدرس عمومی ندارند. هر بار که خریدار روی «دانلود» کلیک می‌کند، یک لینک اختصاصیِ همان کاربر با زمان انقضا ساخته می‌شود.
        </p>
      </div>
      <Group title="لینک‌های دانلود دوره‌ها">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="مدت اعتبار لینک دانلود" htmlFor="d-ttl" required error={e.linkTtlHours} hint="بین ۱ تا ۱۶۸ ساعت (یک هفته). پیش‌فرض: ۴ ساعت." tour="settings-field-link-ttl">
            <div className="relative">
              <Clock className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-sage-500" />
              <Input
                id="d-ttl"
                type="number"
                inputMode="numeric"
                min={1}
                max={168}
                dir="ltr"
                value={v.linkTtlHours}
                onChange={(x) => set("linkTtlHours", Number(x.target.value))}
                className={cn(inputCls, "pr-9 pl-14 text-left text-[15px] font-semibold tabular-nums")}
                aria-invalid={!!e.linkTtlHours || undefined}
              />
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs text-sage-900/45">ساعت</span>
            </div>
          </Field>
          <Field label="حداکثر تعداد IP برای هر لینک" htmlFor="d-ips" required error={e.maxIpsPerLink} hint="اگر لینک از IPهای بیشتری باز شود، مسدود می‌شود (جلوگیری از اشتراک‌گذاری لینک)." tour="settings-field-max-ips">
            <div className="relative">
              <Download className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-sage-500" />
              <Input
                id="d-ips"
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                dir="ltr"
                value={v.maxIpsPerLink}
                onChange={(x) => set("maxIpsPerLink", Number(x.target.value))}
                className={cn(inputCls, "pr-9 text-left text-[15px] font-semibold tabular-nums")}
                aria-invalid={!!e.maxIpsPerLink || undefined}
              />
            </div>
          </Field>
        </div>
        <Field label="روش تحویل فایل" error={e.deliveryMode} tour="settings-field-delivery-mode">
          <div className="grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="روش تحویل فایل">
            {modes.map((m) => {
              const active = v.deliveryMode === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set("deliveryMode", m.value)}
                  className={cn(
                    "flex flex-col gap-1.5 rounded-xl border p-4 text-start transition",
                    active ? "border-sage-600 bg-sage-50/70 ring-3 ring-sage-500/15" : "border-sage-900/10 hover:border-sage-900/20"
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-bold text-sage-950">
                    <span className={cn("grid size-4 place-items-center rounded-full border", active ? "border-sage-700" : "border-sage-900/25")}>
                      {active && <span className="size-2 rounded-full bg-sage-700" />}
                    </span>
                    {m.title}
                  </span>
                  <span className="text-xs leading-6 text-sage-900/60">{m.body}</span>
                </button>
              );
            })}
          </div>
        </Field>
      </Group>
    </>
  );
}

// ── Booking ──────────────────────────────────────────────────────────────

/** JS weekday numbers (0 = Sunday) listed Saturday-first. */
const WEEKDAYS = [
  { n: 6, label: "شنبه" },
  { n: 0, label: "یکشنبه" },
  { n: 1, label: "دوشنبه" },
  { n: 2, label: "سه‌شنبه" },
  { n: 3, label: "چهارشنبه" },
  { n: 4, label: "پنجشنبه" },
  { n: 5, label: "جمعه" },
];

function BookingFields(p: GroupProps<"booking">) {
  const set = useSet(p);
  const { value: v, errors: e } = p;
  const [draft, setDraft] = useState("");
  const addSlot = () => {
    const t = toLatinDigits(draft).trim().replace(/^(\d):/, "0$1:");
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(t) && !v.slots.includes(t) && v.slots.length < 24) set("slots", [...v.slots, t].sort());
    setDraft("");
  };
  const slotError = Object.entries(e).find(([k]) => k.startsWith("slots"))?.[1];

  return (
    <>
      <SwitchField checked={v.enabled} onCheckedChange={(x) => set("enabled", x)} label="رزرو آنلاین نوبت فعال باشد" description="در صورت غیرفعال بودن، فرم رزرو در سایت نمایش داده نمی‌شود." tour="settings-field-booking-enabled" />
      <div className={cn("flex flex-col gap-6 transition", !v.enabled && "pointer-events-none opacity-50")} aria-disabled={!v.enabled}>
        <Group title="ساعت‌های قابل رزرو" description="ساعت شروع هر جلسه. مراجعان فقط این ساعت‌ها را می‌توانند انتخاب کنند.">
          <div data-tour="settings-slots" className="flex flex-wrap items-center gap-2">
            {v.slots.map((s) => (
              <span key={s} className="flex items-center gap-1 rounded-lg bg-sage-50 py-1.5 ps-3 pe-1 text-sm font-semibold text-sage-900 ring-1 ring-sage-900/[0.06] tabular-nums">
                {toFa(s)}
                <button type="button" onClick={() => set("slots", v.slots.filter((x) => x !== s))} className="grid size-6 place-items-center rounded-md text-sage-500 hover:bg-white hover:text-rose-600" aria-label={`حذف ساعت ${s}`}>
                  <X className="size-3.5" />
                </button>
              </span>
            ))}
            <div className="flex items-center gap-1">
              <Input
                dir="ltr"
                type="time"
                step={300}
                value={draft}
                onChange={(x) => setDraft(x.target.value)}
                onKeyDown={(x) => {
                  if (x.key === "Enter") {
                    x.preventDefault();
                    addSlot();
                  }
                }}
                className={cn(inputCls, "h-9 w-32 text-left")}
                aria-label="ساعت جدید"
              />
              <Button type="button" size="sm" variant="outline" className="h-9 rounded-lg" onClick={addSlot} disabled={!draft}>
                <Plus className="size-4" /> افزودن
              </Button>
            </div>
          </div>
          {slotError && <p className="text-xs text-destructive">{slotError}</p>}
        </Group>

        <Group title="روزهای تعطیل" description="در این روزهای هفته امکان رزرو وجود ندارد.">
          <div data-tour="settings-closed-weekdays" className="flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => {
              const closed = v.closedWeekdays.includes(d.n);
              return (
                <label
                  key={d.n}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition",
                    closed ? "border-rose-200 bg-rose-50/60 text-rose-800" : "border-sage-900/10 text-sage-900 hover:border-sage-900/20"
                  )}
                >
                  <Checkbox
                    checked={closed}
                    onCheckedChange={(c) => set("closedWeekdays", c ? [...v.closedWeekdays, d.n] : v.closedWeekdays.filter((x) => x !== d.n))}
                    className="data-checked:border-rose-600 data-checked:bg-rose-600"
                  />
                  {d.label}
                </label>
              );
            })}
          </div>
          {e.closedWeekdays && <p className="text-xs text-destructive">{e.closedWeekdays}</p>}
        </Group>

        <Group title="بازه‌ی رزرو">
          <Field label="تعداد روزهای قابل رزرو از امروز" htmlFor="b-days" error={e.daysAhead} hint="بین ۱ تا ۶۰ روز." tour="settings-field-days-ahead">
            <Input id="b-days" type="number" inputMode="numeric" min={1} max={60} dir="ltr" value={v.daysAhead} onChange={(x) => set("daysAhead", Number(x.target.value))} className={cn(inputCls, "w-40 text-left tabular-nums")} />
          </Field>
        </Group>
      </div>
    </>
  );
}
