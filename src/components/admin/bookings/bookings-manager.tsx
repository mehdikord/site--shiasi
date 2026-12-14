"use client";

import { useState } from "react";
import { CalendarCheck2, CalendarPlus, CalendarX2, CheckCheck, Clock3, MapPin, MoreHorizontal, Pencil, Phone, Trash2, Video } from "lucide-react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { JalaliDatePicker } from "@/components/admin/form/jalali-date-picker";
import { SelectField } from "@/components/admin/form/select-field";
import { FormDialog } from "@/components/admin/form-dialog";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { formatJalali, formatJalaliDateTime, formatWeekday } from "@/lib/jalali";
import { bookingModeLabel, bookingStatusMeta } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Status = keyof typeof bookingStatusMeta;
type Mode = keyof typeof bookingModeLabel;

export type BookingRow = {
  id: number;
  name: string;
  phone: string;
  mode: Mode;
  day: string; // YYYY-MM-DD (Tehran calendar day)
  time: string;
  status: Status;
  adminNote: string | null;
  createdAt: string;
  isPast: boolean;
  isToday: boolean;
};

export type BookingInput = {
  id?: number;
  name: string;
  phone: string;
  mode: Mode;
  date: string;
  time: string;
  status: Status;
  adminNote: string;
};

type FormState = Omit<BookingInput, "date"> & { date: string | null };

const dayIso = (day: string) => `${day}T08:30:00.000Z`; // noon in Tehran

export function BookingsManager({
  rows,
  slots,
  saveAction,
  statusAction,
  deleteAction,
  createLabel,
  empty,
  toolbar,
}: {
  rows: BookingRow[];
  slots: string[];
  saveAction: (input: BookingInput) => Promise<ActionResult>;
  statusAction: (id: number, status: Status) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
  createLabel: string;
  empty: React.ReactNode;
  toolbar: React.ReactNode;
}) {
  const [form, setForm] = useState<FormState | null>(null);
  const save = useAction(saveAction, { onSuccess: () => setForm(null) });
  const status = useAction(statusAction);
  const del = useAction(deleteAction);
  const fe = save.fieldErrors;

  const openCreate = () => {
    save.setFieldErrors({});
    setForm({ name: "", phone: "", mode: "in_person", date: null, time: slots[0] ?? "10:00", status: "confirmed", adminNote: "" });
  };
  const openEdit = (r: BookingRow) => {
    save.setFieldErrors({});
    setForm({ id: r.id, name: r.name, phone: r.phone, mode: r.mode, date: dayIso(r.day), time: r.time, status: r.status, adminNote: r.adminNote ?? "" });
  };
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const timeOptions = [...new Set([...slots, ...(form?.time ? [form.time] : [])])].sort().map((t) => ({ value: t, label: toFa(t) }));

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-sage-900/[0.06] px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
        {toolbar}
        <Button data-tour="booking-create" onClick={openCreate} className="h-10 shrink-0 rounded-xl bg-sage-800 hover:bg-sage-900">
          <CalendarPlus className="size-4" /> {createLabel}
        </Button>
      </div>

      {rows.length === 0 ? (
        empty
      ) : (
        <DataTable tour="bookings-table" className="min-w-[860px]">
          <thead>
            <tr>
              <Th>زمان جلسه</Th>
              <Th>مراجع</Th>
              <Th>نوع جلسه</Th>
              <Th>وضعیت</Th>
              <Th>ثبت</Th>
              <Th className="w-24">
                <span className="sr-only">عملیات</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const meta = bookingStatusMeta[r.status];
              return (
                <Tr key={r.id} className={cn(r.isPast && r.status !== "pending" && "opacity-70")}>
                  <Td tour={i === 0 ? "booking-row-time" : undefined}>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex w-14 shrink-0 flex-col items-center rounded-xl py-1.5 ring-1",
                          r.isToday ? "bg-sage-800 text-white ring-sage-800" : "bg-sage-50 text-sage-900 ring-sage-900/[0.06]"
                        )}
                      >
                        <span className={cn("text-[10px]", r.isToday ? "text-white/70" : "text-sage-900/50")}>{r.isToday ? "امروز" : formatWeekday(dayIso(r.day))}</span>
                        <span className="text-sm font-black tabular-nums">{toFa(r.time)}</span>
                      </span>
                      <span className="text-sm text-sage-900">{formatJalali(dayIso(r.day))}</span>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "booking-row-client" : undefined}>
                    <button type="button" onClick={() => openEdit(r)} className="block text-start font-semibold text-sage-950 hover:text-sage-700">
                      {r.name}
                    </button>
                    <a href={`tel:${r.phone}`} dir="ltr" className="inline-flex items-center gap-1 text-xs text-sage-900/55 tabular-nums hover:text-sage-900">
                      <Phone className="size-3" />
                      {toFa(r.phone)}
                    </a>
                    {r.adminNote && <p className="mt-0.5 line-clamp-1 max-w-56 text-xs text-sage-900/45">یادداشت: {r.adminNote}</p>}
                  </Td>
                  <Td tour={i === 0 ? "booking-row-mode" : undefined}>
                    <span className="inline-flex items-center gap-1.5 text-sm text-sage-900/75">
                      {r.mode === "online" ? <Video className="size-4 text-sky-600" /> : <MapPin className="size-4 text-sage-600" />}
                      {bookingModeLabel[r.mode]}
                    </span>
                  </Td>
                  <Td tour={i === 0 ? "booking-row-status" : undefined}>
                    <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
                  </Td>
                  <Td tour={i === 0 ? "booking-row-created" : undefined} className="text-xs whitespace-nowrap text-sage-900/50">{formatJalaliDateTime(r.createdAt)}</Td>
                  <Td tour={i === 0 ? "booking-row-actions" : undefined}>
                    <div className="flex items-center justify-end gap-1">
                      {r.status === "pending" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={status.pending}
                          onClick={() => status.run(r.id, "confirmed")}
                          className="h-8 rounded-lg text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          <CalendarCheck2 className="size-4" /> تأیید
                        </Button>
                      )}
                      <DropdownMenu dir="rtl">
                        <DropdownMenuTrigger asChild>
                          <Button size="icon-sm" variant="ghost" className="rounded-lg text-sage-700" aria-label="عملیات بیشتر">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl">
                          <DropdownMenuItem onSelect={() => openEdit(r)}>
                            <Pencil className="size-4" /> ویرایش و یادداشت
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {r.status !== "confirmed" && (
                            <DropdownMenuItem onSelect={() => status.run(r.id, "confirmed")}>
                              <CalendarCheck2 className="size-4 text-emerald-600" /> تأیید نوبت
                            </DropdownMenuItem>
                          )}
                          {r.status !== "completed" && (
                            <DropdownMenuItem onSelect={() => status.run(r.id, "completed")}>
                              <CheckCheck className="size-4 text-sage-600" /> برگزار شد
                            </DropdownMenuItem>
                          )}
                          {r.status !== "cancelled" && (
                            <DropdownMenuItem onSelect={() => status.run(r.id, "cancelled")}>
                              <CalendarX2 className="size-4 text-rose-600" /> لغو نوبت
                            </DropdownMenuItem>
                          )}
                          {r.status !== "pending" && (
                            <DropdownMenuItem onSelect={() => status.run(r.id, "pending")}>
                              <Clock3 className="size-4 text-amber-600" /> بازگشت به «در انتظار»
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <ConfirmButton
                        trigger={
                          <Button size="icon-sm" variant="ghost" className="rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700" aria-label="حذف">
                            <Trash2 className="size-4" />
                          </Button>
                        }
                        description={`نوبت «${r.name}» در ${formatJalali(dayIso(r.day))} ساعت ${toFa(r.time)} برای همیشه حذف می‌شود. برای حفظ سابقه، لغو کردن نوبت پیشنهاد می‌شود.`}
                        onConfirm={async () => (await del.run(r.id)).ok}
                      />
                    </div>
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </DataTable>
      )}

      <FormDialog
        open={!!form}
        onOpenChange={(o) => !o && setForm(null)}
        title={form?.id ? "ویرایش نوبت" : "ثبت نوبت جدید"}
        description={form?.id ? undefined : "برای مراجعانی که تلفنی یا حضوری نوبت گرفته‌اند."}
        icon={CalendarPlus}
        pending={save.pending}
        size="lg"
        onSubmit={() => form && save.run({ ...form, date: form.date ?? "" })}
      >
        {form && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field tour="booking-field-name" label="نام مراجع" htmlFor="bk-name" required error={fe.name}>
                <Input id="bk-name" autoFocus value={form.name} maxLength={100} onChange={(e) => set("name", e.target.value)} className={inputCls} aria-invalid={!!fe.name || undefined} />
              </Field>
              <Field tour="booking-field-phone" label="شماره موبایل" htmlFor="bk-phone" required error={fe.phone}>
                <Input
                  id="bk-phone"
                  dir="ltr"
                  inputMode="tel"
                  placeholder="09xxxxxxxxx"
                  value={form.phone}
                  maxLength={20}
                  onChange={(e) => set("phone", e.target.value)}
                  className={cn(inputCls, "text-left tabular-nums")}
                  aria-invalid={!!fe.phone || undefined}
                />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field tour="booking-field-date" label="تاریخ" required error={fe.date}>
                <JalaliDatePicker value={form.date} onChange={(v) => set("date", v)} clearable={false} invalid={!!fe.date} />
              </Field>
              <Field tour="booking-field-time" label="ساعت" htmlFor="bk-time" required error={fe.time}>
                <SelectField id="bk-time" value={form.time} onChange={(v) => set("time", v)} options={timeOptions} invalid={!!fe.time} />
              </Field>
              <Field tour="booking-field-mode" label="نوع جلسه" htmlFor="bk-mode" required error={fe.mode}>
                <SelectField id="bk-mode" value={form.mode} onChange={(v) => set("mode", v as Mode)} options={Object.entries(bookingModeLabel).map(([value, label]) => ({ value, label }))} />
              </Field>
            </div>
            <Field tour="booking-field-status" label="وضعیت" htmlFor="bk-status">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-sage-900/[0.04] p-1 sm:grid-cols-4" role="radiogroup" aria-label="وضعیت">
                {(Object.keys(bookingStatusMeta) as Status[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={form.status === s}
                    onClick={() => set("status", s)}
                    className={cn(
                      "h-9 rounded-lg text-[13px] font-medium transition",
                      form.status === s ? "bg-white text-sage-950 shadow-sm ring-1 ring-sage-900/[0.06]" : "text-sage-900/60 hover:text-sage-950"
                    )}
                  >
                    {bookingStatusMeta[s].label}
                  </button>
                ))}
              </div>
            </Field>
            <Field tour="booking-field-note" label="یادداشت داخلی" htmlFor="bk-note" error={fe.adminNote} hint="فقط برای مدیران قابل مشاهده است.">
              <Textarea id="bk-note" value={form.adminNote} maxLength={5000} onChange={(e) => set("adminNote", e.target.value)} className={textareaCls} />
            </Field>
          </>
        )}
      </FormDialog>
    </>
  );
}
