"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Armchair, CalendarCheck, CheckCircle2, Loader2, Video } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidIranMobile } from "@/components/shared/consultation-form";
import { cn } from "@/lib/utils";

type Day = { key: string; weekday: string; date: string };

const SLOTS = ["۱۰:۰۰", "۱۱:۰۰", "۱۲:۰۰", "۱۴:۰۰", "۱۵:۰۰", "۱۶:۰۰", "۱۷:۰۰", "۱۸:۰۰", "۱۹:۰۰"];

/** Builds the next working days (Friday off). Runs on the client only. */
function buildDays(count = 7): Day[] {
  const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "long" });
  const date = new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long" });
  const days: Day[] = [];
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (days.length < count) {
    if (d.getDay() !== 5) {
      days.push({ key: d.toISOString().slice(0, 10), weekday: weekday.format(d), date: date.format(d) });
    }
    d.setDate(d.getDate() + 1);
  }
  return days;
}

/** Deterministic mock availability so that some slots look booked. */
const isBooked = (dayIndex: number, slotIndex: number) => (dayIndex * 3 + slotIndex * 5) % 7 === 0;

export function BookingWidget({ className, defaultMode = "حضوری" }: { className?: string; defaultMode?: "حضوری" | "آنلاین" }) {
  const id = useId();
  const [days, setDays] = useState<Day[]>([]);
  const [mode, setMode] = useState<"حضوری" | "آنلاین">(defaultMode);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dates must be computed on the client
    setDays(buildDays());
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (slot === null) return setError("لطفاً یک ساعت خالی را انتخاب کنید.");
    if (name.trim().length < 3) return setError("لطفاً نام خود را وارد کنید.");
    if (!isValidIranMobile(mobile)) return setError("شماره موبایل معتبر نیست.");
    setError("");
    setStatus("loading");
    await new Promise((r) => setTimeout(r, 1100));
    setStatus("done");
    toast.success("نوبت شما رزرو شد", {
      description: `جلسه‌ی ${mode} — ${days[day]?.weekday} ${days[day]?.date}، ساعت ${SLOTS[slot]}`,
    });
  };

  if (status === "done") {
    return (
      <div className={cn("flex flex-col items-center gap-4 rounded-[2rem] bg-white p-8 text-center ring-1 ring-sage-100", className)}>
        <span className="grid size-16 place-items-center rounded-full bg-sage-100">
          <CheckCircle2 className="size-8 text-sage-600" />
        </span>
        <h3 className="text-xl font-bold text-sage-950">نوبت شما با موفقیت ثبت شد</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          جلسه‌ی {mode}، {days[day]?.weekday} {days[day]?.date} ساعت {slot !== null && SLOTS[slot]}.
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

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn("flex flex-col gap-5 rounded-[2rem] bg-white p-5 shadow-[0_30px_80px_-40px_rgba(30,70,64,0.35)] ring-1 ring-sage-100 md:p-7", className)}
    >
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
          {days.length === 0
            ? Array.from({ length: 5 }).map((_, i) => <span key={i} className="h-[68px] w-[84px] shrink-0 animate-pulse rounded-2xl bg-sand-100" />)
            : days.map((d, i) => (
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
          {SLOTS.map((t, i) => {
            const booked = isBooked(day, i);
            return (
              <button
                key={t}
                type="button"
                disabled={booked}
                onClick={() => setSlot(i)}
                className={cn(
                  "h-10 rounded-xl border text-sm transition-all duration-300",
                  booked && "cursor-not-allowed border-dashed border-sage-100 text-sage-900/25 line-through",
                  !booked && slot === i && "border-sage-600 bg-sage-100 font-semibold text-sage-800",
                  !booked && slot !== i && "border-sage-100 text-sage-900/80 hover:border-sage-300"
                )}
              >
                {t}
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
          <Input id={`${id}-n`} value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl border-sage-100 bg-sand-50" />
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
            placeholder="09123456789"
            className="h-11 rounded-xl border-sage-100 bg-sand-50 text-right placeholder:text-right"
          />
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <Button type="submit" disabled={status === "loading"} className="h-12 rounded-2xl bg-sage-700 text-base hover:bg-sage-800">
        {status === "loading" ? <Loader2 className="size-5 animate-spin" /> : <CalendarCheck className="size-5" />}
        {status === "loading" ? "در حال ثبت..." : "ثبت نوبت"}
      </Button>
    </form>
  );
}
