"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Check, MessageCircle } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SectionHeading } from "@/components/shared/section-heading";
import { ServiceIcon } from "@/components/shared/service-icon";
import type { ServiceItem } from "@/lib/public-types";
import { toFa } from "@/lib/format";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ServicesSection({ services }: { services: ServiceItem[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = root.current?.querySelector<HTMLElement>(".svc-track");
        if (!track) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        gsap.to(track, {
          x: distance,
          ease: "none",
          scrollTrigger: {
            trigger: ".svc-pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        gsap.to(".svc-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: ".svc-pin", start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} id="services" className="relative bg-sand-100/70">
      <div className="svc-pin flex flex-col justify-center overflow-hidden py-20 lg:h-svh lg:py-0">
        <div className="container-x flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="خدمات ما"
            title={
              <>
                مسیرهایی برای <span className="text-sage-600">آرامش</span> و رشد
              </>
            }
            description="از ارزیابی بالینی تا روان‌درمانی عمیق؛ هر خدمت با دقت و متناسب با نیاز شما طراحی شده است."
          />
          <div className="hidden w-64 flex-col gap-3 lg:flex">
            <div className="h-1 overflow-hidden rounded-full bg-sage-200/70">
              <div className="svc-progress h-full origin-right scale-x-0 rounded-full bg-sage-600" />
            </div>
            <Link href="/services" className="group flex items-center gap-1.5 self-end text-sm font-semibold text-sage-700">
              مشاهده‌ی همه خدمات
              <ArrowUpLeft className="size-4 transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </div>
        </div>

        <div className="mt-10 overflow-x-auto pb-4 [scrollbar-width:none] lg:mt-14 lg:overflow-visible lg:pb-0">
          <div className="svc-track flex w-max snap-x snap-mandatory gap-5 ps-5 pe-5 md:ps-8 lg:snap-none lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pe-16">
            {services.map((s, i) => (
              <Link
                key={s.slug}
                href={`/services#${s.slug}`}
                className="group relative flex h-[440px] w-[300px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[2rem] text-white md:h-[480px] md:w-[340px]"
              >
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute inset-0">
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-[1.4s] ease-calm group-hover:scale-110"
                    />
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-sage-950/90 via-sage-950/35 to-transparent transition-opacity duration-700 group-hover:opacity-95" />

                <div className="absolute top-5 inset-x-5 flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/90 text-sage-700 backdrop-blur">
                    <ServiceIcon name={s.icon} className="size-6" />
                  </span>
                  <span className="font-display text-sm text-white/80">{toFa(String(i + 1).padStart(2, "0"))}</span>
                </div>

                <div className="relative flex flex-col gap-3 p-6">
                  <div className="flex gap-1.5">
                    {s.modes.map((m) => (
                      <span key={m} className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] backdrop-blur">
                        {m}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-2xl font-extrabold">{s.title}</h3>
                  <p className="text-sm leading-7 text-white/75">{s.short}</p>
                  <ul className="grid max-h-0 gap-1.5 overflow-hidden text-sm text-white/85 opacity-0 transition-all duration-700 ease-calm group-hover:max-h-40 group-hover:opacity-100">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="size-4 text-sage-300" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-sage-200">
                    بیشتر بدانید
                    <ArrowUpLeft className="size-4 transition-transform duration-500 group-hover:-translate-x-1 group-hover:-translate-y-1" />
                  </span>
                </div>
              </Link>
            ))}

            <div className="flex h-[440px] w-[300px] shrink-0 snap-start flex-col justify-between rounded-[2rem] bg-sage-800 p-7 text-white md:h-[480px] md:w-[340px]">
              <span className="grid size-14 place-items-center rounded-2xl bg-white/10">
                <MessageCircle className="size-7 text-sage-200" />
              </span>
              <div className="flex flex-col gap-4">
                <h3 className="text-2xl leading-10 font-extrabold">نمی‌دانید از کجا شروع کنید؟</h3>
                <p className="text-sm leading-7 text-white/70">
                  یک تماس کوتاه و رایگان، کمک می‌کند بهترین مسیر درمانی متناسب با شما را انتخاب کنیم.
                </p>
                <Link
                  href="/services#free-consultation"
                  className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-sage-900 transition hover:bg-sand-100"
                >
                  مشاوره‌ی رایگان
                  <ArrowUpLeft className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
