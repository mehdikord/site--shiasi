"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { CheckCircle2, Loader2, Phone, Send, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { submitConsultationAction } from "@/app/(site)/actions";
import { isValidIranMobile } from "@/lib/phone";
import { cn } from "@/lib/utils";

export { isValidIranMobile };

export type ServiceOption = { slug: string; title: string };

type ConsultationFormProps = {
  variant?: "card" | "glass";
  withTopic?: boolean;
  defaultTopic?: string;
  submitLabel?: string;
  className?: string;
  /** Services offered in the optional topic select. */
  services?: ServiceOption[];
};

type Errors = { name?: string; mobile?: string };

/**
 * Free-consultation / call-back request form. Validated on the client for
 * instant feedback and again on the server (Server Action).
 */
export function ConsultationForm({
  variant = "card",
  withTopic = false,
  defaultTopic,
  submitLabel = "درخواست مشاوره رایگان",
  className,
  services = [],
}: ConsultationFormProps) {
  const id = useId();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [topic, setTopic] = useState(defaultTopic ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "done">("idle");
  const [pending, startTransition] = useTransition();
  const [website, setWebsite] = useState("");
  const glass = variant === "glass";

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 3) next.name = "لطفاً نام و نام خانوادگی را وارد کنید.";
    if (!isValidIranMobile(mobile)) next.mobile = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).";
    setErrors(next);
    if (Object.keys(next).length) return;

    startTransition(async () => {
      let res;
      try {
        res = await submitConsultationAction({ name, phone: mobile, service: topic || undefined, website });
      } catch {
        res = { ok: false as const, error: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید." };
      }
      if (!res.ok) {
        setErrors({ name: res.fieldErrors?.name, mobile: res.fieldErrors?.phone });
        toast.error(res.error);
        return;
      }
      setStatus("done");
      toast.success("درخواست شما ثبت شد", {
        description: `${name.trim()} عزیز، همکاران ما به‌زودی برای هماهنگی مشاوره‌ی رایگان با شما تماس می‌گیرند.`,
      });
    });
  };

  if (status === "done") {
    return (
      <div
        className={cn(
          "flex flex-col items-center gap-4 rounded-3xl p-8 text-center",
          glass ? "bg-white/10 text-white backdrop-blur-xl" : "bg-white shadow-sm ring-1 ring-sage-100",
          className
        )}
      >
        <span className={cn("grid size-16 place-items-center rounded-full", glass ? "bg-white/15" : "bg-sage-100")}>
          <CheckCircle2 className={cn("size-8", glass ? "text-sage-200" : "text-sage-600")} />
        </span>
        <h3 className="text-xl font-bold">درخواست شما با موفقیت ثبت شد</h3>
        <p className={cn("text-sm leading-7", glass ? "text-white/75" : "text-muted-foreground")}>
          در کمتر از ۲۴ ساعت کاری با شماره‌ی <span dir="ltr">{mobile}</span> تماس می‌گیریم.
        </p>
        <Button
          variant="ghost"
          className={cn("rounded-full", glass && "text-white hover:bg-white/10 hover:text-white")}
          onClick={() => {
            setStatus("idle");
            setName("");
            setMobile("");
          }}
        >
          ثبت درخواست جدید
        </Button>
      </div>
    );
  }

  const fieldCls = cn(
    "h-13 rounded-2xl text-base md:text-sm",
    glass
      ? "border-white/20 bg-white/10 text-white placeholder:text-white/50 focus-visible:border-white/50 focus-visible:ring-white/20"
      : "border-sage-100 bg-sand-50 placeholder:text-sage-900/35"
  );
  const labelCls = cn("text-sm font-medium", glass ? "text-white/85" : "text-sage-900");
  const iconCls = cn("pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2", glass ? "text-white/60" : "text-sage-500");

  return (
    <form onSubmit={onSubmit} noValidate className={cn("flex flex-col gap-4", className)}>
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-name`} className={labelCls}>
          نام و نام خانوادگی
        </Label>
        <div className="relative">
          <UserRound className={iconCls} />
          <Input
            id={`${id}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً: سارا محمدی"
            autoComplete="name"
            aria-invalid={!!errors.name}
            className={cn(fieldCls, "ps-11")}
          />
        </div>
        {errors.name && <p className={cn("text-xs", glass ? "text-rose-200" : "text-destructive")}>{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-mobile`} className={labelCls}>
          شماره موبایل
        </Label>
        <div className="relative">
          <Phone className={iconCls} />
          <Input
            id={`${id}-mobile`}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            aria-invalid={!!errors.mobile}
            className={cn(fieldCls, "ps-3 pe-11 text-right placeholder:text-right")}
          />
        </div>
        {errors.mobile && <p className={cn("text-xs", glass ? "text-rose-200" : "text-destructive")}>{errors.mobile}</p>}
      </div>

      {withTopic && services.length > 0 && (
        <div className="flex flex-col gap-2">
          <Label className={labelCls}>موضوع مشاوره (اختیاری)</Label>
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className={cn(fieldCls, "w-full ps-4 data-[size=default]:h-13")}>
              <SelectValue placeholder="انتخاب خدمت" />
            </SelectTrigger>
            <SelectContent>
              {services.map((s) => (
                <SelectItem key={s.slug} value={s.slug}>
                  {s.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Button
        type="submit"
        disabled={pending}
        className={cn(
          "mt-2 h-13 rounded-2xl text-base font-semibold",
          glass ? "bg-white text-sage-900 hover:bg-sand-100" : "bg-sage-700 hover:bg-sage-800"
        )}
      >
        {pending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-4 -scale-x-100" />}
        {pending ? "در حال ثبت..." : submitLabel}
      </Button>
      <p className={cn("text-center text-xs", glass ? "text-white/55" : "text-muted-foreground")}>
        اطلاعات شما کاملاً محرمانه می‌ماند.
      </p>
    </form>
  );
}
