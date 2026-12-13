"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Armchair, CalendarCheck, CalendarX2, CheckCircle2, Loader2, Video } from "lucide-react";
import { toast } from "sonner";
import { submitBookingAction } from "@/app/(site)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toFa } from "@/lib/format";
import { isValidIranMobile } from "@/lib/phone";
import type { BookingAvailability } from "@/lib/server/booking-availability";
import { cn } from "@/lib/utils";

type ModeLabel = "حضوری" | "آنلاین";
const modeValue = { حضوری: "in_person", آنلاین: "online" } as const;

/** Appointment picker; availability is computed on the server from the booking settings. */
export function BookingWidget({
  availability,
  className,
  defaultMode = "حضوری",
}: {
  availability: BookingAvailability;
  className?: string;
  defaultMode?: ModeLabel;
}) {
  const id = useId();
  const [days, setDays] = useState(availability.days);
  const [mode, setMode] = useState<ModeLabel>(defaultMode);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "done">("idle");
  const [pending, startTransition] = useTransition();

  const markTaken = (key: string, time: string) =>
    setDays((all) => all.map((d) => (d.key === key ? { ...d, slots: d.slots.map((x) => (x.time === time ? { ...x, taken: true } : x)) } : d)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const current = days[day];
    if (!current || slot === null) return setError("لطفاً یک ساعت خالی را انتخاب کنید.");
    if (name.trim().length < 3) return setError("لطفاً نام خود را وارد کنید.");
    if (!isValidIranMobile(mobile)) return setError("شماره موبایل معتبر نیست.");
    setError("");
    startTransition(async () => {
      let res;
      try {
        res = await submitBookingAction({ name, phone: mobile, mode: modeValue[mode], date: current.key, time: slot, website });
      } catch {
        res = { ok: false as const, error: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید." };
      }
      if (!res.ok) {
        if (res.fieldErrors?.time === "taken") {
          markTaken(current.key, slot);
          setSlot(null);
        }
        setError(res.error);
        toast.error(res.error);
        return;
      }
      markTaken(current.key, slot);
      setStatus("done");
      toast.success("نوبت شما ثبت شد", { description: `جلسه‌ی ${mode} — ${current.weekday} ${current.date}، ساعت ${toFa(slot)}` });
    });
  };

  if (!availability.enabled || days.length === 0) {
    return (
      <div className={cn("flex flex-col items-center gap-4 rounded-[2rem] bg-white p-8 text-center ring-1 ring-sage-100", className)}>
        <span className="grid size-16 place-items-center rounded-full bg-sand-100">
          <CalendarX2 className="size-8 text-sage-600" />
        </span>
        <h3 className="text-xl font-bold text-sage-950">رزرو آنلاین موقتاً در دسترس نیست</h3>
        <p className="text-sm leading-7 text-muted-foreground">برای هماهنگی نوبت، لطفاً با مرکز تماس بگیرید یا فرم مشاوره‌ی رایگان را پر کنید.</p>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className={cn("flex flex-col items-center gap-4 rounded-[2rem] bg-white p-8 text-center ring-1 ring-sage-100", className)}>
        <span className="grid size-16 place-items-center rounded-full bg-sage-100">
          <CheckCircle2 className="size-8 text-sage-600" />
        </span>
        <h3 className="text-xl font-bold text-sage-950">نوبت شما با موفقیت ثبت شد</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          جلسه‌ی {mode}، {days[day]?.weekday} {days[day]?.date} ساعت {slot !== null && toFa(slot)}.
          <br />
          پیامک تأیید به‌زودی برای شما ارسال می‌شود.
        </p>
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => {
            setStatus("idle");
            setSlot(null);
          }}
        >
          رزرو نوبت دیگر
        </Button>
      </div>
    );
  }

  const currentSlots = days[day]?.slots ?? [];

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn("flex flex-col gap-5 rounded-[2rem] bg-white p-5 shadow-[0_30px_80px_-40px_rgba(30,70,64,0.35)] ring-1 ring-sage-100 md:p-7", className)}
    >
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-sage-100 text-sage-700">
          <CalendarCheck className="size-5" />
        </span>
        <div>
          <h3 className="text-lg font-bold text-sage-950">دریافت نوبت</h3>
          <p className="text-xs text-muted-foreground">زمان مناسب خود را انتخاب کنید</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-sand-100 p-1.5">
        {(["حضوری", "آنلاین"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-300",
              mode === m ? "bg-white text-sage-800 shadow-sm" : "text-sage-900/55 hover:text-sage-900"
            )}
          >
            {m === "حضوری" ? <Armchair className="size-4" /> : <Video className="size-4" />}
            جلسه {m}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-medium text-sage-900">انتخاب روز</span>
        <div data-lenis-prevent className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {days.map((d, i) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => {
                    setDay(i);
                    setSlot(null);
                  }}
                  className={cn(
                    "flex h-[68px] w-[84px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border text-xs transition-all duration-300",
                    day === i ? "border-sage-600 bg-sage-700 text-white" : "border-sage-100 bg-sand-50 text-sage-900 hover:border-sage-300"
                  )}
                >
                  <span className="font-semibold">{d.weekday}</span>
                  <span className={day === i ? "text-white/75" : "text-sage-900/50"}>{d.date}</span>
                </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-medium text-sage-900">ساعت‌های در دسترس</span>
        <div className="grid grid-cols-3 gap-2">
          {currentSlots.map(({ time, taken: booked }) => {
            return (
              <button
                key={time}
                type="button"
                disabled={booked}
                aria-pressed={slot === time}
                aria-label={booked ? `ساعت ${toFa(time)} — رزرو شده` : `ساعت ${toFa(time)}`}
                onClick={() => setSlot(time)}
                className={cn(
                  "h-10 rounded-xl border text-sm transition-all duration-300",
                  booked && "cursor-not-allowed border-dashed border-sage-100 text-sage-900/25 line-through",
                  !booked && slot === time && "border-sage-600 bg-sage-100 font-semibold text-sage-800",
                  !booked && slot !== time && "border-sage-100 text-sage-900/80 hover:border-sage-300"
                )}
              >
                {toFa(time)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-n`} className="text-xs text-sage-900/70">
            نام و نام خانوادگی
          </Label>
          <Input id={`${id}-n`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100} className="h-11 rounded-xl border-sage-100 bg-sand-50 placeholder:text-sage-900/35" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-m`} className="text-xs text-sage-900/70">
            شماره موبایل
          </Label>
          <Input
            id={`${id}-m`}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            inputMode="tel"
            dir="ltr"
            autoComplete="tel"
            maxLength={20}
            placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
            className="h-11 rounded-xl border-sage-100 bg-sand-50 text-right placeholder:text-right placeholder:text-sage-900/35"
          />
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <Button type="submit" disabled={pending} className="h-12 rounded-2xl bg-sage-700 text-base hover:bg-sage-800">
        {pending ? <Loader2 className="size-5 animate-spin" /> : <CalendarCheck className="size-5" />}
        {pending ? "در حال ثبت..." : "ثبت نوبت"}
      </Button>
    </form>
  );
}
