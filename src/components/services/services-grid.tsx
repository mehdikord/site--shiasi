"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, CalendarCheck, Check, Clock, LayoutGrid, MessageCircle, PhoneCall, Sparkles, Armchair, Video } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { ServiceIcon } from "@/components/shared/service-icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import type { ServiceItem as Service } from "@/lib/public-types";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const filters = [
  { key: "all", label: "همه", wide: "همه خدمات", icon: LayoutGrid },
  { key: "حضوری", label: "حضوری", icon: Armchair },
  { key: "آنلاین", label: "آنلاین", icon: Video },
] as const;
type FilterKey = (typeof filters)[number]["key"];

const bookingHref = (s: Service) => (s.ctaTarget === "courses" ? "/courses" : "/contact#booking");
const bookingLabel = (s: Service) => (s.ctaTarget === "courses" ? "مشاهده دوره‌ها" : "رزرو نوبت");

export function ServicesGrid({ services }: { services: Service[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const list = filter === "all" ? services : services.filter((s) => s.modes.includes(filter));
  const countFor = (k: FilterKey) => (k === "all" ? services.length : services.filter((s) => s.modes.includes(k)).length);
  const firstRun = useRef(true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".svc-card");
        const from = { autoAlpha: 0, y: 50, scale: 0.96, filter: "blur(8px)" };
        const to = { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "power3.out", clearProps: "filter,transform" };
        if (firstRun.current) {
          firstRun.current = false;
          gsap.set(cards, from);
          ScrollTrigger.batch(cards, {
            start: "top 88%",
            once: true,
            onEnter: (batch) => gsap.to(batch, { ...to, stagger: 0.1 }),
          });
        } else {
          gsap.fromTo(cards, from, { ...to, duration: 0.7, stagger: 0.06 });
        }
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [filter], revertOnUpdate: false }
  );

  return (
    <div ref={root} className="flex flex-col gap-10">
      {/* Filter */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="فیلتر نوع جلسه"
          className="inline-flex gap-1 rounded-full bg-white p-1.5 shadow-[0_10px_30px_-18px_rgba(30,70,64,0.35)] ring-1 ring-sage-100"
        >
          {filters.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-300 sm:px-5",
                filter === f.key ? "bg-sage-700 text-white shadow-md" : "text-sage-900/65 hover:text-sage-900"
              )}
            >
              <f.icon className="size-4" />
              {"wide" in f ? (
                <>
                  <span className="sm:hidden">{f.label}</span>
                  <span className="hidden sm:inline">{f.wide}</span>
                </>
              ) : (
                f.label
              )}
              <span
                className={cn(
                  "grid min-w-5 place-items-center rounded-full px-1 text-[11px]",
                  filter === f.key ? "bg-white/20" : "bg-sage-100 text-sage-700"
                )}
              >
                {toFa(countFor(f.key))}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <ServiceCard key={s.slug} service={s} index={services.indexOf(s)} />
        ))}
        {/* Fill the last row: span when the CTA would sit alone */}
        <CtaCard
          wide={(list.length + 1) % 3 === 1}
          className={cn(list.length % 2 === 0 && "md:col-span-2", (list.length + 1) % 3 === 1 ? "lg:col-span-3" : "lg:col-span-1")}
        />
      </div>
    </div>
  );
}

function ServiceCard({ service: s, index }: { service: Service; index: number }) {
  return (
    <div id={s.slug} className="svc-card group/card scroll-mt-28 rounded-[2rem] target:ring-2 target:ring-sage-500 target:ring-offset-4 target:ring-offset-background">
      <SpotlightCard
        theme="light"
        spotlightColor="rgba(120, 170, 150, 0.35)"
        intensity={0.5}
        spotlightSize={320}
        className="flex h-full flex-col rounded-[2rem] p-2.5! transition-transform duration-500 ease-calm group-hover/card:-translate-y-1.5"
      >
        {/* Media */}
        <div className="relative aspect-[16/11] overflow-hidden rounded-[1.6rem]">
          <Image
            src={s.image}
            alt={s.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.4s] ease-calm group-hover/card:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sage-950/70 via-sage-950/10 to-sage-950/20" />
          <span className="absolute top-3 start-4 font-display text-4xl text-white/90 italic drop-shadow-md">
            {toFa(String(index + 1).padStart(2, "0"))}
          </span>
          <div className="absolute top-4 end-4 flex gap-1.5">
            {s.modes.map((m) => (
              <span key={m} className="flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-sage-800 backdrop-blur">
                {m === "حضوری" ? <Armchair className="size-3" /> : <Video className="size-3" />}
                {m}
              </span>
            ))}
          </div>
          {s.duration && (
            <span className="absolute bottom-4 end-4 flex items-center gap-1.5 rounded-full bg-sage-950/40 px-3 py-1 text-xs text-white backdrop-blur">
              <Clock className="size-3.5" />
              {s.duration}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="relative flex flex-1 flex-col gap-3 px-3 pt-0 pb-3 sm:px-4">
          <span className="relative z-10 -mt-8 grid size-16 place-items-center rounded-2xl bg-white text-sage-700 shadow-[0_12px_30px_-12px_rgba(30,70,64,0.45)] ring-4 ring-white transition-all duration-500 ease-calm group-hover/card:rotate-[-8deg] group-hover/card:bg-sage-700 group-hover/card:text-white">
            <ServiceIcon name={s.icon} className="size-7" />
          </span>

          <h2 className="text-xl font-black text-sage-950">{s.title}</h2>
          <p className="text-sm leading-7 text-sage-900/65">{s.short}</p>

          <ul className="flex flex-col gap-2 pt-1">
            {s.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-sage-900/85">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-sage-100">
                  <Check className="size-3 text-sage-700" />
                </span>
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex items-center gap-2 border-t border-dashed border-sage-100 pt-4">
            <ServiceDialog service={s} index={index} />
            <Button asChild className="h-11 flex-1 rounded-full bg-sage-700 hover:bg-sage-800">
              <Link href={bookingHref(s)}>
                <CalendarCheck className="size-4" />
                {bookingLabel(s)}
              </Link>
            </Button>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}

function ServiceDialog({ service: s, index }: { service: Service; index: number }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 flex-1 rounded-full border-sage-200 text-sage-800 hover:bg-sage-50">
          جزئیات بیشتر
          <ArrowUpLeft className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[90svh] gap-0 overflow-y-auto rounded-[2rem] p-0 sm:max-w-lg" data-lenis-prevent>
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-[2rem]">
          <Image src={s.image} alt={s.title} fill sizes="512px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-sage-950/85 via-sage-950/20 to-transparent" />
          <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-3 text-white">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/90 text-sage-700">
                <ServiceIcon name={s.icon} className="size-6" />
              </span>
              <DialogTitle className="text-2xl font-black text-white">{s.title}</DialogTitle>
            </div>
            <span className="font-display text-3xl text-white/80 italic">{toFa(String(index + 1).padStart(2, "0"))}</span>
          </div>
        </div>
        <div className="flex flex-col gap-5 p-6">
          <div className="flex flex-wrap gap-2 text-xs">
            {s.modes.map((m) => (
              <span key={m} className="rounded-full bg-lavender-100 px-3 py-1 font-semibold text-lavender-700">
                جلسه {m}
              </span>
            ))}
            {s.duration && (
              <span className="flex items-center gap-1 rounded-full bg-sage-50 px-3 py-1 text-sage-800">
                <Clock className="size-3.5" />
                {s.duration}
              </span>
            )}
          </div>
          <DialogDescription className="text-right text-[15px] leading-8 text-sage-900/75">{s.description}</DialogDescription>
          <ul className="grid gap-2.5 rounded-2xl bg-sand-100 p-4">
            {s.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-sage-900">
                <Check className="size-4 text-sage-600" />
                {f}
              </li>
            ))}
          </ul>
          <div className="grid gap-2 sm:grid-cols-2">
            <DialogClose asChild>
              <Button asChild variant="outline" className="h-12 rounded-full border-sage-200">
                <a href="#free-consultation">
                  <PhoneCall className="size-4" />
                  مشاوره رایگان
                </a>
              </Button>
            </DialogClose>
            <Button asChild className="h-12 rounded-full bg-sage-700 hover:bg-sage-800">
              <Link href={bookingHref(s)}>
                <CalendarCheck className="size-4" />
                {bookingLabel(s)}
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CtaCard({ className, wide = false }: { className?: string; wide?: boolean }) {
  return (
    <div
      className={cn(
        "svc-card relative isolate flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[2rem] p-7 text-white",
        wide && "lg:min-h-0 lg:flex-row lg:items-center lg:justify-start lg:gap-10 lg:p-12",
        className
      )}
    >
      <Image src="/images/hills.jpg" alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sage-900/95 via-sage-800/85 to-lavender-700/70" />
      <div aria-hidden="true" className="animate-breathe absolute -top-16 -end-16 -z-10 size-56 rounded-full bg-sage-300/30 blur-3xl" />

      <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur", wide && "lg:size-24 lg:rounded-[1.75rem]")}>
        <MessageCircle className={cn("size-7 text-sage-100", wide && "lg:size-11")} />
      </span>
      <div className={cn("flex flex-col gap-4", wide && "lg:max-w-2xl")}>
        <span className="flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
          <Sparkles className="size-3.5" />
          رایگان و بدون تعهد
        </span>
        <h2 className="text-2xl leading-10 font-black">نمی‌دانید کدام خدمت برای شما مناسب است؟</h2>
        <p className="text-sm leading-7 text-white/75">
          در یک تماس کوتاه، نیاز شما را می‌شنویم و بهترین مسیر درمانی را با هم انتخاب می‌کنیم.
        </p>
        <Button asChild className="h-12 w-fit rounded-full bg-white px-6 text-sage-900 hover:bg-sand-100">
          <a href="#free-consultation">
            <PhoneCall className="size-4" />
            درخواست مشاوره‌ی رایگان
          </a>
        </Button>
      </div>
    </div>
  );
}
