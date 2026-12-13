"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  GraduationCap,
  Leaf,
  MonitorSmartphone,
  ShieldCheck,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Magnet from "@/components/reactbits/Magnet";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const trustItems = [
  { icon: ShieldCheck, label: "محرمانگی کامل" },
  { icon: BadgeCheck, label: "رویکردهای علمی معتبر" },
  { icon: MonitorSmartphone, label: "حضوری در تهران و آنلاین در سراسر جهان" },
] as const;

export function Hero({ title, slogan }: { title: string; slogan: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Slow settle-in: the landscape breathes into frame once.
        gsap.fromTo(
          ".hero-bg",
          { scale: 1.14 },
          { scale: 1.04, duration: 2.6, ease: "power3.out" }
        );
        // Parallax on scroll: image drifts down, copy lifts and fades away.
        gsap.to(".hero-bg-wrap", {
          y: 72,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-copy", {
          y: -56,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        // Content is visible by default; only animate from a near-visible state.
        gsap.from(".hero-fade", {
          autoAlpha: 0,
          y: 18,
          duration: 1,
          stagger: 0.1,
          delay: 0.25,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        });
        // Scroll cue gently pulses.
        gsap.to(".hero-scroll-dot", {
          y: 14,
          duration: 1.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-label="معرفی" className="relative">
      <div className="relative flex min-h-svh w-full items-center overflow-hidden bg-sage-950">
        {/* Living green mountainscape */}
        <div className="hero-bg-wrap absolute -inset-y-8 inset-x-0">
          <Image
            src="/images/hills.jpg"
            alt=""
            fill
            preload
            quality={80}
            sizes="100vw"
            className="hero-bg object-cover object-[70%_center]"
          />
        </div>

        {/* Legibility gradients — dark enough, in every zone, for white type */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_left,var(--color-sage-950)_0%,color-mix(in_oklch,var(--color-sage-950)_82%,transparent)_34%,color-mix(in_oklch,var(--color-sage-950)_46%,transparent)_58%,color-mix(in_oklch,var(--color-sage-950)_16%,transparent)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--color-sage-950)_88%,transparent),transparent)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-56 bg-[linear-gradient(to_top,color-mix(in_oklch,var(--color-sage-950)_88%,transparent),transparent)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_46%,color-mix(in_oklch,var(--color-sage-500)_22%,transparent),transparent_55%)]"
        />

        <div className="hero-copy relative z-10 container-x flex w-full flex-col items-start pt-28 pb-28 text-white md:pt-40 md:pb-32">
          <span className="hero-fade inline-flex items-center gap-2 rounded-full border border-white/25 bg-sage-950/45 px-4 py-1.5 text-xs font-semibold backdrop-blur-md md:text-sm">
            <Leaf className="size-4 text-sage-300" />
            {title}
          </span>

          <h1 className="hero-fade mt-6 max-w-3xl text-[2.35rem] leading-[1.4] font-black text-balance sm:text-5xl sm:leading-[1.35] lg:text-7xl lg:leading-[1.25]">
            فضایی امن برای
            <br />
            شنیده‌شدن و آرامش
          </h1>

          <p className="hero-fade mt-4 text-xl font-semibold text-sage-100 md:mt-5 md:text-2xl">{slogan}</p>

          <p className="hero-fade mt-3 max-w-xl text-base leading-8 text-white/90 md:mt-4 md:text-lg md:leading-9">
            روانشناسی بالینی، مشاوره و روان‌درمانی در فضایی امن، محرمانه و همدلانه؛ حضوری در تهران و
            آنلاین در هر کجای جهان.
          </p>

          <div className="hero-fade mt-7 flex flex-wrap items-center gap-3 md:mt-9">
            <Magnet padding={60} magnetStrength={4}>
              <Button
                asChild
                className="h-13 rounded-full bg-sage-600 px-8 text-base font-bold text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] hover:bg-sage-500"
              >
                <Link href="/contact#booking">
                  <CalendarCheck className="size-5" />
                  رزرو نوبت مشاوره
                </Link>
              </Button>
            </Magnet>
            <Button
              asChild
              variant="outline"
              className="h-13 rounded-full border-white/40 bg-sage-950/40 px-7 text-base font-semibold text-white backdrop-blur-md hover:bg-white/15 hover:text-white"
            >
              <Link href="/courses">
                <GraduationCap className="size-5" />
                مشاهده دوره‌ها
              </Link>
            </Button>
          </div>

          <ul className="hero-fade mt-6 flex flex-wrap items-center gap-2.5 md:mt-10">
            {trustItems.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-sage-950/45 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md"
              >
                <Icon className="size-3.5 text-sage-300" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Scroll cue */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="container-x flex items-center justify-between gap-4 pb-7">
            <p className="hero-fade hidden max-w-sm text-xs leading-6 text-white/85 md:block">
              هر مسیرِ رشد، با یک گفت‌وگوی امن آغاز می‌شود؛ قدم اول را امروز بردارید.
            </p>
            <a
              href="#intro"
              aria-label="ادامه و مشاهده بخش بعدی صفحه"
              className="hero-fade group inline-flex items-center gap-3 rounded-full border border-white/25 bg-sage-950/45 py-2 pe-4 ps-2 text-xs font-semibold text-white backdrop-blur-md transition outline-none hover:bg-sage-950/65 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-sage-950"
            >
              <span className="grid h-7 w-5 place-items-start justify-center rounded-full border border-white/40 pt-1.5">
                <span className="hero-scroll-dot size-1.5 rounded-full bg-sage-200" />
              </span>
              اسکرول کنید
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
