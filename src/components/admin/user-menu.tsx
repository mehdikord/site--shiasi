"use client";

import { useState } from "react";
import { ChevronDown, KeyRound, LogOut, UserRound } from "lucide-react";
import { logoutAction, updateProfileAction } from "@/app/admins/actions";
import { Field, inputCls } from "@/components/admin/form/field";
import { FormDialog } from "@/components/admin/form-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";

export function UserMenu({ name, phone }: { name: string; phone: string }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const initial = name.trim().charAt(0) || "A";

  return (
    <>
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger data-tour="user-menu" className="flex items-center gap-2.5 rounded-xl py-1.5 ps-1.5 pe-2.5 transition outline-none hover:bg-sage-900/[0.04] focus-visible:ring-3 focus-visible:ring-sage-500/20">
          <Avatar className="size-9 rounded-xl">
            <AvatarFallback className="rounded-xl bg-sage-800 text-sm font-bold text-sage-50">{initial}</AvatarFallback>
          </Avatar>
          <span className="hidden flex-col text-start leading-tight sm:flex">
            <span className="text-sm font-bold text-sage-950">{name}</span>
            <span className="text-[11px] text-sage-900/50" dir="ltr">
              {phone}
            </span>
          </span>
          <ChevronDown className="size-4 text-sage-900/40" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 rounded-xl">
          <DropdownMenuLabel className="text-xs text-sage-900/50">حساب کاربری</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => setProfileOpen(true)} className="gap-2 rounded-lg">
            <UserRound className="size-4" />
            ویرایش پروفایل و رمز عبور
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => logoutAction()} className="gap-2 rounded-lg text-rose-600 focus:text-rose-700">
            <LogOut className="size-4" />
            خروج از حساب
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} name={name} phone={phone} />
    </>
  );
}

function ProfileDialog({ open, onOpenChange, name, phone }: { open: boolean; onOpenChange: (v: boolean) => void; name: string; phone: string }) {
  const [form, setForm] = useState({ name, phone, currentPassword: "", newPassword: "" });
  const { run, pending, fieldErrors } = useAction(updateProfileAction, {
    onSuccess: () => {
      onOpenChange(false);
      setForm((f) => ({ ...f, currentPassword: "", newPassword: "" }));
    },
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="ویرایش پروفایل"
      description="برای تغییر شماره موبایل یا رمز عبور، رمز فعلی را وارد کنید."
      icon={KeyRound}
      pending={pending}
      onSubmit={() => run(form)}
    >
      <Field label="نام" required error={fieldErrors.name}>
        <Input value={form.name} onChange={set("name")} className={inputCls} />
      </Field>
      <Field label="شماره موبایل" required error={fieldErrors.phone}>
        <Input value={form.phone} onChange={set("phone")} dir="ltr" className={`${inputCls} text-right`} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="رمز فعلی" error={fieldErrors.currentPassword}>
          <Input type="password" value={form.currentPassword} onChange={set("currentPassword")} autoComplete="current-password" className={inputCls} />
        </Field>
        <Field label="رمز جدید" error={fieldErrors.newPassword} hint="حداقل ۸ کاراکتر؛ خالی = بدون تغییر">
          <Input type="password" value={form.newPassword} onChange={set("newPassword")} autoComplete="new-password" className={inputCls} />
        </Field>
      </div>
    </FormDialog>
  );
}
