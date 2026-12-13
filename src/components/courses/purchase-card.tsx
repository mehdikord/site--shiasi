"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Award, CheckCircle2, Clock, CreditCard, Infinity as InfinityIcon, Loader2, Lock, MonitorPlay, PlayCircle, ShieldCheck, Tag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidIranMobile } from "@/lib/phone";
import type { CourseDetail as Course } from "@/lib/public-types";
import { discountPercent, formatPrice, toFa } from "@/lib/format";

export function PurchaseCard({ course }: { course: Course }) {
  const final = course.salePrice ?? course.price;
  const off = discountPercent(course.price, course.salePrice);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponOk, setCouponOk] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const payable = couponOk ? Math.round(final * 0.9) : final;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "ARAMESH") {
      setCouponOk(true);
      toast.success("کد تخفیف ۱۰٪ اعمال شد");
    } else {
      setCouponOk(false);
      toast.error("کد تخفیف معتبر نیست", { description: "برای تست از کد ARAMESH استفاده کنید." });
    }
  };

  const pay = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return setError("لطفاً نام خود را وارد کنید.");
    if (!isValidIranMobile(mobile)) return setError("شماره موبایل معتبر نیست.");
    setError("");
    setStatus("loading");
    await new Promise((r) => setTimeout(r, 1400));
    setStatus("done");
    toast.success("ثبت‌نام شما انجام شد", { description: `دسترسی به «${course.title}» فعال شد. (نسخه‌ی نمایشی)` });
  };

  return (
    <div className="flex flex-col gap-5 rounded-[2rem] bg-white p-4 shadow-[0_40px_90px_-50px_rgba(30,70,64,0.5)] ring-1 ring-sage-100">
      <CoursePreview course={course} />

      <div className="flex flex-col gap-1 px-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-sage-900/60">قیمت دوره</span>
          {off > 0 && (
            <span className="rounded-full bg-lavender-500 px-2.5 py-1 text-xs font-bold text-white">{toFa(off)}٪ تخفیف</span>
          )}
        </div>
        {course.salePrice != null && <span className="text-sm text-sage-900/40 line-through">{formatPrice(course.price)}</span>}
        <span className="text-3xl font-black text-sage-800">{final === 0 ? "رایگان" : formatPrice(final)}</span>
      </div>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v && status === "done") setStatus("idle");
        }}
      >
        <DialogTrigger asChild>
          <Button className="h-13 rounded-2xl bg-sage-700 text-base font-bold hover:bg-sage-800">
            <CreditCard className="size-5" />
            ثبت‌نام و خرید دوره
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md rounded-[2rem] p-0 sm:max-w-md" dir="rtl">
          {status === "done" ? (
            <div className="flex flex-col items-center gap-4 p-8 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-sage-100">
                <CheckCircle2 className="size-8 text-sage-600" />
              </span>
              <DialogTitle className="text-xl">خرید با موفقیت انجام شد</DialogTitle>
              <DialogDescription className="leading-7">
                لینک دسترسی به دوره به شماره‌ی <span dir="ltr">{mobile}</span> پیامک شد. این یک نسخه‌ی نمایشی است و پرداختی انجام نشده است.
              </DialogDescription>
              <Button className="rounded-full bg-sage-700 hover:bg-sage-800" onClick={() => setOpen(false)}>
                متوجه شدم
              </Button>
            </div>
          ) : (
            <form onSubmit={pay} noValidate className="flex flex-col gap-5 p-6 md:p-8">
              <DialogHeader className="text-right">
                <DialogTitle className="text-xl">تکمیل خرید</DialogTitle>
                <DialogDescription className="leading-7">{course.title}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="buy-name">نام و نام خانوادگی</Label>
                  <Input id="buy-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="buy-mobile">شماره موبایل</Label>
                  <Input id="buy-mobile" dir="ltr" inputMode="tel" placeholder="09123456789" value={mobile} onChange={(e) => setMobile(e.target.value)} className="h-11 rounded-xl text-right placeholder:text-right" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="buy-coupon">کد تخفیف</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-sage-500" />
                      <Input id="buy-coupon" dir="ltr" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="ARAMESH" className="h-11 rounded-xl ps-9 text-right placeholder:text-right" />
                    </div>
                    <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={applyCoupon}>
                      اعمال
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl bg-sand-100 p-4 text-sm">
                <div className="flex justify-between text-sage-900/70">
                  <span>قیمت دوره</span>
                  <span>{formatPrice(course.price)}</span>
                </div>
                {course.price - payable > 0 && (
                  <div className="flex justify-between text-lavender-700">
                    <span>تخفیف</span>
                    <span>− {formatPrice(course.price - payable)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-sage-200 pt-2 font-bold text-sage-950">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{formatPrice(payable)}</span>
                </div>
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <Button type="submit" disabled={status === "loading"} className="h-12 rounded-2xl bg-sage-700 text-base hover:bg-sage-800">
                {status === "loading" ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
                {status === "loading" ? "در حال اتصال به درگاه..." : "پرداخت امن"}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="size-4" />
                پرداخت از طریق درگاه امن (نسخه‌ی نمایشی)
              </p>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ul className="grid gap-3 px-2 pb-2 text-sm text-sage-900/75">
        <li className="flex items-center gap-2.5">
          <Clock className="size-4 text-sage-500" />
          {toFa(course.hours)} ساعت آموزش، {toFa(course.lessonsCount)} جلسه
        </li>
        <li className="flex items-center gap-2.5">
          <MonitorPlay className="size-4 text-sage-500" />
          نوع برگزاری: {course.format}
        </li>
        <li className="flex items-center gap-2.5">
          <InfinityIcon className="size-4 text-sage-500" />
          دسترسی دائمی به محتوا و به‌روزرسانی‌ها
        </li>
        <li className="flex items-center gap-2.5">
          <Award className="size-4 text-sage-500" />
          گواهی معتبر پایان دوره
        </li>
      </ul>
    </div>
  );
}

function CoursePreview({ course }: { course: Course }) {
  const [playing, setPlaying] = useState(false);
  if (playing && course.previewVideo) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-black">
        <video controls autoPlay playsInline preload="metadata" poster={course.image} className="size-full object-contain">
          <source src={course.previewVideo.url} type={course.previewVideo.mimeType} />
        </video>
      </div>
    );
  }
  return (
    <div className="relative aspect-video overflow-hidden rounded-[1.5rem]">
      <Image src={course.image} alt={course.title} fill sizes="400px" className="object-cover" />
      {course.previewVideo && (
        <>
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute inset-0 grid place-items-center bg-sage-950/30 transition hover:bg-sage-950/40"
            aria-label="پخش ویدیوی معرفی دوره"
          >
            <span className="grid size-16 place-items-center rounded-full bg-white/90 text-sage-700 shadow-xl transition hover:scale-110">
              <PlayCircle className="size-8" />
            </span>
          </button>
          <span className="pointer-events-none absolute bottom-3 start-3 rounded-full bg-sage-950/50 px-3 py-1 text-xs text-white backdrop-blur">ویدیوی معرفی</span>
        </>
      )}
    </div>
  );
}
