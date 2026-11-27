"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import CountUp from "@/components/reactbits/CountUp";
import { BreathingOrb } from "@/components/home/breathing-orb";
import { stats } from "@/lib/data/about";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function IntroSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Arch rises out of a slit, image drifts inside it
        gsap.fromTo(
          ".intro-arch",
          { "--ab": "100%" },
          { "--ab": "0%", ease: "power3.out", duration: 1.6, scrollTrigger: { trigger: ".intro-arch", start: "top 85%", once: true } }
        );
        gsap.fromTo(
          ".intro-arch-img",
          { yPercent: -10, scale: 1.15 },
          { yPercent: 10, scale: 1.05, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } }
        );
        gsap.from(".intro-fade", {
          autoAlpha: 0,
          y: 24,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
        gsap.from(".intro-line", {
          scaleX: 0,
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: ".intro-line", start: "top 90%", once: true },
        });
        gsap.from(".intro-stat", {
          autoAlpha: 0,
          y: 30,
          duration: 1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".intro-stats", start: "top 90%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative overflow-hidden py-24 md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute top-1/3 -end-32 size-[380px] rounded-full bg-lavender-200/35 blur-[110px]" />

      <div className="container-x relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          {/* Statement */}
          <div className="flex flex-col gap-8">
            <div className="intro-fade flex items-center gap-3 text-xs font-semibold text-sage-600">
              <span className="h-px w-10 bg-sage-400" />
              باور ما
              <span className="font-display text-sm font-normal text-sage-400 italic" dir="ltr">
                our belief
              </span>
            </div>

            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -start-2 font-display text-[7rem] leading-none text-sage-200/70 select-none md:-start-6"
              >
                ”
              </span>
              <ScrollReveal
                baseOpacity={0.14}
                enableBlur
                blurStrength={5}
                baseRotation={0}
                containerClassName="relative !my-0"
                textClassName="!text-[clamp(1.2rem,2.1vw,1.75rem)] !leading-[2.05] !font-semibold text-sage-950 text-balance"
              >
                ما باور داریم هر انسانی توان رشد و ترمیم را در درون خود دارد؛ گاهی فقط به فضایی امن، همراهی آگاه و کمی زمان نیاز است تا دوباره خودش را پیدا کند.
              </ScrollReveal>
            </div>

            <div className="intro-fade flex flex-wrap items-center gap-x-8 gap-y-5">
              <div className="flex items-center gap-3">
                <div className="relative size-12 overflow-hidden rounded-full ring-2 ring-white">
                  <Image src="/images/doctor-2.jpg" alt="دکتر یاسمن شیاسی" fill sizes="48px" className="object-cover object-top" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-sage-950">دکتر یاسمن شیاسی</span>
                  <span className="text-xs text-sage-900/50">روانشناس بالینی</span>
                </div>
              </div>
              <span className="hidden h-8 w-px bg-sage-200 sm:block" />
              <span className="font-display text-2xl text-sage-500 italic" dir="ltr">
                Y. Shiasi
              </span>
            </div>
          </div>

          {/* Visual */}
          <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[340px]">
            <div aria-hidden="true" className="absolute -inset-5 border border-dashed border-sage-300/80 [border-radius:50%_50%_3rem_3rem/36%_36%_3rem_3rem]" />
            <div
              className="intro-arch relative aspect-[3/4] overflow-hidden [border-radius:50%_50%_2.5rem_2.5rem/37.5%_37.5%_2.5rem_2.5rem] [--ab:0%] [clip-path:inset(0_0_var(--ab)_0_round_50%_50%_2.5rem_2.5rem/37.5%_37.5%_2.5rem_2.5rem)]"
              style={{ "--ab": "0%" } as CSSProperties}
            >
              <Image
                src="/images/mindfulness.jpg"
                alt="ذهن‌آگاهی و آرامش"
                fill
                sizes="340px"
                className="intro-arch-img object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sage-950/30 to-transparent" />
            </div>
            <div className="intro-fade absolute -bottom-7 left-1/2 w-max -translate-x-1/2 rounded-full bg-white/85 py-2.5 ps-3 pe-6 shadow-[0_20px_50px_-20px_rgba(30,70,64,0.45)] ring-1 ring-white backdrop-blur-xl lg:-left-12 lg:translate-x-0">
              <BreathingOrb />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-24 md:mt-28">
          <div className="intro-line h-px origin-right bg-gradient-to-l from-sage-300 via-sage-200 to-transparent" />
          <div className="intro-stats grid grid-cols-2 gap-y-10 pt-10 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className="intro-stat flex flex-col gap-2 border-s border-sage-200 ps-5 md:ps-7">
                <span className="font-display text-xs text-sage-400 italic" dir="ltr">
                  0{i + 1}
                </span>
                <span className="text-4xl font-extralight tracking-tight text-sage-800 md:text-5xl">
                  <CountUp to={s.value} duration={2.4} separator="٬" suffix={s.suffix} persianDigits />
                </span>
                <span className="text-sm text-sage-900/55">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
