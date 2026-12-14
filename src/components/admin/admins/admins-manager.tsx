"use client";

import { useState } from "react";
import { Eye, EyeOff, LockOpen, LogOut, Plus, ShieldCheck, Wand2 } from "lucide-react";
import { DataTable, Td, Th, Tr } from "@/components/admin/data/table";
import { Field, inputCls } from "@/components/admin/form/field";
import { SwitchField } from "@/components/admin/form/switch-field";
import { FormDialog } from "@/components/admin/form-dialog";
import { RowActions } from "@/components/admin/row-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { toFa } from "@/lib/format";
import { formatJalaliDateTime } from "@/lib/jalali";
import { cn } from "@/lib/utils";

export type AdminRow = {
  id: number;
  name: string;
  phone: string;
  isActive: boolean;
  isSelf: boolean;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  sessions: number;
  createdAt: string;
};

type FormState = { id?: number; name: string; phone: string; password: string; isActive: boolean; isSelf: boolean };

function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
  const bytes = crypto.getRandomValues(new Uint32Array(14));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function AdminsManager({
  rows,
  saveAction,
  deleteAction,
  unlockAction,
  revokeAction,
}: {
  rows: AdminRow[];
  saveAction: (input: { id?: number; name: string; phone: string; password: string; isActive: boolean }) => Promise<ActionResult>;
  deleteAction: (id: number) => Promise<ActionResult>;
  unlockAction: (id: number) => Promise<ActionResult>;
  revokeAction: (id: number) => Promise<ActionResult>;
}) {
  const [form, setForm] = useState<FormState | null>(null);
  const [showPass, setShowPass] = useState(false);
  const save = useAction(saveAction, { onSuccess: () => setForm(null) });
  const del = useAction(deleteAction);
  const unlock = useAction(unlockAction);
  const revoke = useAction(revokeAction);
  const fe = save.fieldErrors;
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  const open = (r?: AdminRow) => {
    save.setFieldErrors({});
    setShowPass(false);
    setForm(r ? { id: r.id, name: r.name, phone: r.phone, password: "", isActive: r.isActive, isSelf: r.isSelf } : { name: "", phone: "", password: "", isActive: true, isSelf: false });
  };

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-sage-900/[0.06] px-5 py-4">
        <p data-tour="admins-count" className="text-sm text-sage-900/60">{toFa(rows.length)} مدیر</p>
        <Button data-tour="admin-create" onClick={() => open()} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
          <Plus className="size-4" /> افزودن مدیر
        </Button>
      </div>

      <DataTable tour="admins-table" className="min-w-[860px]">
        <thead>
          <tr>
            <Th>مدیر</Th>
            <Th>وضعیت</Th>
            <Th>آخرین ورود</Th>
            <Th className="text-center">نشست فعال</Th>
            <Th>عضویت</Th>
            <Th className="w-32">
              <span className="sr-only">عملیات</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const locked = !!r.lockedUntil;
            return (
              <Tr key={r.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold", r.isSelf ? "bg-sage-800 text-white" : "bg-sage-100 text-sage-800")}>
                      {r.name.trim().charAt(0)}
                    </span>
                    <div>
                      <button type="button" data-tour={i === 0 ? "admin-row-name" : undefined} onClick={() => open(r)} className="flex items-center gap-2 text-start font-semibold text-sage-950 hover:text-sage-700">
                        {r.name}
                        {r.isSelf && <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10.5px] font-semibold text-sage-700">شما</span>}
                      </button>
                      <span dir="ltr" className="block text-right text-xs text-sage-900/50 tabular-nums">
                        {toFa(r.phone)}
                      </span>
                    </div>
                  </div>
                </Td>
                <Td tour={i === 0 ? "admin-row-status" : undefined}>
                  {locked ? (
                    <StatusBadge tone="red">قفل تا {formatJalaliDateTime(r.lockedUntil).split("،").pop()?.trim()}</StatusBadge>
                  ) : r.isActive ? (
                    <StatusBadge tone="green">فعال</StatusBadge>
                  ) : (
                    <StatusBadge tone="gray">غیرفعال</StatusBadge>
                  )}
                </Td>
                <Td tour={i === 0 ? "admin-row-last-login" : undefined}>
                  {r.lastLoginAt ? (
                    <>
                      <span className="block text-sm text-sage-900">{formatJalaliDateTime(r.lastLoginAt)}</span>
                      {r.lastLoginIp && (
                        <span dir="ltr" className="block text-right text-xs text-sage-900/45 tabular-nums">
                          IP {r.lastLoginIp}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-sm text-sage-900/40">هنوز وارد نشده</span>
                  )}
                </Td>
                <Td tour={i === 0 ? "admin-row-sessions" : undefined} className="text-center tabular-nums">{toFa(r.sessions)}</Td>
                <Td tour={i === 0 ? "admin-row-created" : undefined} className="text-xs whitespace-nowrap text-sage-900/55">{formatJalaliDateTime(r.createdAt)}</Td>
                <Td tour={i === 0 ? "admin-row-actions" : undefined}>
                  <RowActions
                    onEdit={() => open(r)}
                    onDelete={r.isSelf ? undefined : async () => (await del.run(r.id)).ok}
                    deleteDescription={`حساب «${r.name}» حذف و همه‌ی نشست‌های آن بسته می‌شود. فایل‌ها و محتوایی که این مدیر ساخته باقی می‌مانند.`}
                  >
                    {locked && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="icon-sm" variant="ghost" disabled={unlock.pending} onClick={() => unlock.run(r.id)} className="rounded-lg text-amber-600 hover:bg-amber-50" aria-label="رفع قفل">
                            <LockOpen className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>رفع قفل حساب</TooltipContent>
                      </Tooltip>
                    )}
                    {(r.isSelf ? r.sessions > 1 : r.sessions > 0) && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="icon-sm" variant="ghost" disabled={revoke.pending} onClick={() => revoke.run(r.id)} className="rounded-lg text-sage-700" aria-label="خروج از همه‌ی دستگاه‌ها">
                            <LogOut className="size-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{r.isSelf ? "خروج از دستگاه‌های دیگر" : "خروج از همه‌ی دستگاه‌ها"}</TooltipContent>
                      </Tooltip>
                    )}
                  </RowActions>
                </Td>
              </Tr>
            );
          })}
        </tbody>
      </DataTable>

      <FormDialog
        open={!!form}
        onOpenChange={(o) => !o && setForm(null)}
        title={form?.id ? "ویرایش مدیر" : "مدیر جدید"}
        description="ورود به پنل با شماره موبایل و رمز عبور انجام می‌شود."
        icon={ShieldCheck}
        pending={save.pending}
        onSubmit={() => {
          if (!form) return;
          save.run({ id: form.id, name: form.name, phone: form.phone, password: form.password, isActive: form.isActive });
        }}
      >
        {form && (
          <>
            <Field tour="admin-field-name" label="نام" htmlFor="ad-name" required error={fe.name}>
              <Input id="ad-name" autoFocus value={form.name} maxLength={100} onChange={(e) => set("name", e.target.value)} className={inputCls} aria-invalid={!!fe.name || undefined} />
            </Field>
            <Field tour="admin-field-phone" label="شماره موبایل" htmlFor="ad-phone" required error={fe.phone}>
              <Input
                id="ad-phone"
                dir="ltr"
                inputMode="tel"
                autoComplete="off"
                placeholder="09xxxxxxxxx"
                value={form.phone}
                maxLength={20}
                onChange={(e) => set("phone", e.target.value)}
                className={cn(inputCls, "text-left tabular-nums")}
                aria-invalid={!!fe.phone || undefined}
              />
            </Field>
            <Field
              tour="admin-field-password"
              label={form.id ? "رمز عبور جدید" : "رمز عبور"}
              htmlFor="ad-pass"
              required={!form.id}
              error={fe.password}
              hint={form.id ? "خالی بگذارید تا تغییر نکند. با تغییر رمز، این مدیر از همه‌ی دستگاه‌ها خارج می‌شود." : "حداقل ۸ کاراکتر."}
              aside={
                <button
                  type="button"
                  onClick={() => {
                    set("password", generatePassword());
                    setShowPass(true);
                  }}
                  className="flex items-center gap-1 text-xs font-medium text-sage-700 hover:text-sage-950"
                >
                  <Wand2 className="size-3.5" /> ساخت رمز قوی
                </button>
              }
            >
              <div className="relative">
                <Input
                  id="ad-pass"
                  dir="ltr"
                  type={showPass ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  maxLength={128}
                  onChange={(e) => set("password", e.target.value)}
                  className={cn(inputCls, "pr-10 text-left")}
                  aria-invalid={!!fe.password || undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-sage-500 hover:bg-sage-50 hover:text-sage-800"
                  aria-label={showPass ? "پنهان کردن رمز" : "نمایش رمز"}
                >
                  {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>
            {form.isSelf ? (
              <p data-tour="admin-field-active" className="rounded-xl bg-sage-50 px-4 py-3 text-xs leading-6 text-sage-900/60">این حساب کاربری شماست و نمی‌توانید آن را غیرفعال یا حذف کنید.</p>
            ) : (
              <SwitchField tour="admin-field-active" checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} label="حساب فعال" description="مدیر غیرفعال نمی‌تواند وارد پنل شود و نشست‌های فعلی‌اش بسته می‌شود." />
            )}
            {fe.isActive && <p className="text-xs text-destructive">{fe.isActive}</p>}
          </>
        )}
      </FormDialog>
    </>
  );
}
