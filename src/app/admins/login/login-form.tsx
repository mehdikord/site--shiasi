"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, LockKeyhole, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction, type LoginState } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone" className="text-sm text-sage-900">
          شماره موبایل
        </Label>
        <div className="relative">
          <Smartphone className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-sage-500" />
          <Input
            id="phone"
            name="phone"
            dir="ltr"
            inputMode="tel"
            autoComplete="username"
            placeholder="09xxxxxxxxx"
            required
            autoFocus
            aria-invalid={!!state.fieldErrors?.phone}
            className="h-12 rounded-xl bg-white ps-10 text-right text-base placeholder:text-right"
          />
        </div>
        {state.fieldErrors?.phone && <p className="text-xs text-destructive">{state.fieldErrors.phone}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="text-sm text-sage-900">
          رمز عبور
        </Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-sage-500" />
          <Input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={!!state.fieldErrors?.password}
            className="h-12 rounded-xl bg-white ps-10 pe-11 text-base"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute end-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-sage-500 hover:bg-sage-50"
            aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {state.fieldErrors?.password && <p className="text-xs text-destructive">{state.fieldErrors.password}</p>}
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-sage-900/75">
        <Checkbox name="remember" />
        مرا به خاطر بسپار (۱۴ روز)
      </label>

      {state.error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700 ring-1 ring-rose-600/15">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="h-12 rounded-xl bg-sage-800 text-base font-bold hover:bg-sage-900">
        {pending && <Loader2 className="size-5 animate-spin" />}
        {pending ? "در حال بررسی..." : "ورود به پنل"}
      </Button>
    </form>
  );
}
