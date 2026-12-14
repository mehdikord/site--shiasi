"use client";

import { useState } from "react";
import { DayPicker } from "@daypicker/persian";
import "@daypicker/react/style.css";
import { CalendarDays, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toFa } from "@/lib/format";
import { formatJalali, formatJalaliDateTime } from "@/lib/jalali";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Jalali (Solar Hijri) date picker. The value is an ISO-8601 (Gregorian, UTC)
 * string — exactly what is stored in the database.
 */
export function JalaliDatePicker({
  value,
  onChange,
  withTime = false,
  placeholder = "انتخاب تاریخ",
  invalid,
  disabled,
  clearable = true,
  fromDate,
  tour,
}: {
  value: string | null;
  onChange: (iso: string | null) => void;
  withTime?: boolean;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  fromDate?: Date;
  tour?: string;
}) {
  const [open, setOpen] = useState(false);
  const date = value ? new Date(value) : null;
  const [month, setMonth] = useState<Date>(date ?? new Date());

  const emit = (d: Date | null, h = date?.getHours() ?? 9, m = date?.getMinutes() ?? 0) => {
    if (!d) return onChange(null);
    const next = new Date(d);
    if (withTime) next.setHours(h, m, 0, 0);
    else next.setHours(12, 0, 0, 0); // noon avoids day shifts across time zones
    onChange(next.toISOString());
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setMonth(date ?? new Date());
      }}
    >
      <PopoverTrigger asChild disabled={disabled}>
        <button
          data-tour={tour}
          type="button"
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-xl border border-sage-900/10 bg-white px-3 text-start text-sm transition outline-none hover:border-sage-900/20 focus-visible:border-sage-500 focus-visible:ring-3 focus-visible:ring-sage-500/15 disabled:opacity-50",
            invalid && "border-destructive",
            !date && "text-sage-900/40"
          )}
        >
          <CalendarDays className="size-4 shrink-0 text-sage-500" />
          <span className="flex-1 truncate">{date ? (withTime ? formatJalaliDateTime(date) : formatJalali(date)) : placeholder}</span>
          {clearable && date && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              className="grid size-6 place-items-center rounded-md text-sage-500 hover:bg-sage-50 hover:text-rose-600"
              aria-label="پاک کردن تاریخ"
            >
              <X className="size-3.5" />
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto rounded-2xl p-3" dir="rtl">
        <DayPicker
          mode="single"
          selected={date ?? undefined}
          month={month}
          onMonthChange={setMonth}
          onSelect={(d) => {
            emit(d ?? null);
            if (!withTime) setOpen(false);
          }}
          captionLayout="dropdown"
          startMonth={new Date(2015, 0)}
          endMonth={new Date(new Date().getFullYear() + 5, 11)}
          disabled={fromDate ? { before: fromDate } : undefined}
          className="jalali-picker"
        />
        {withTime && (
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-sage-900/[0.06] pt-3">
            <span className="text-xs text-sage-900/60">ساعت</span>
            <div className="flex items-center gap-1" dir="ltr">
              <select
                aria-label="ساعت"
                value={date?.getHours() ?? 9}
                onChange={(e) => emit(date ?? new Date(), Number(e.target.value), date?.getMinutes() ?? 0)}
                className="h-9 rounded-lg border border-sage-900/10 bg-white px-2 text-sm"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {toFa(pad(i))}
                  </option>
                ))}
              </select>
              <span>:</span>
              <select
                aria-label="دقیقه"
                value={Math.floor((date?.getMinutes() ?? 0) / 5) * 5}
                onChange={(e) => emit(date ?? new Date(), date?.getHours() ?? 9, Number(e.target.value))}
                className="h-9 rounded-lg border border-sage-900/10 bg-white px-2 text-sm"
              >
                {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
                  <option key={m} value={m}>
                    {toFa(pad(m))}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
        <div className="mt-3 flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-lg"
            onClick={() => {
              const now = new Date();
              setMonth(now);
              emit(now, now.getHours(), now.getMinutes());
              if (!withTime) setOpen(false);
            }}
          >
            امروز
          </Button>
          <div className="flex-1" />
          <Button type="button" size="sm" className="rounded-lg bg-sage-800 hover:bg-sage-900" onClick={() => setOpen(false)}>
            تأیید
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
