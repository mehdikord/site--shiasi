"use client";

import { useRef } from "react";
import Image from "next/image";
import { Coffee, Headphones, Lock, Sun } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import CircularText from "@/components/reactbits/CircularText";
import { SectionHeading } from "@/components/shared/section-heading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const features = [
  { icon: Sun, title: "نور طبیعی و رنگ‌های آرام", text: "فضایی روشن با رنگ‌های طبیعت که ذهن را آرام می‌کند." },
  { icon: Lock, title: "حریم خصوصی کامل", text: "اتاق‌های عایق صدا و ورود و خروج بدون انتظار در جمع." },
  { icon: Headphones, title: "سکوت و موسیقی ملایم", text: "اتاق انتظار دنج با موسیقی بی‌کلام و نور گرم." },
  { icon: Coffee, title: "چای گیاهی و پذیرایی", text: "دمنوش‌های آرامش‌بخش پیش از شروع جلسه." },
];

export function CalmSpaceSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          const speed = Number(el.dataset.speed);
          gsap.fromTo(
            el,
            { yPercent: speed * 12 },
            {
              yPercent: -speed * 12,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
        gsap.fromTo(
          ".calm-main",
          { "--ci": "16%" },
          {
            "--ci": "0%",
            ease: "none",
            scrollTrigger: { trigger: ".calm-main", start: "top 90%", end: "top 35%", scrub: true },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-sage-900 py-24 text-white md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute -end-40 top-20 size-[520px] rounded-full bg-sage-500/20 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -start-40 bottom-0 size-[420px] rounded-full bg-lavender-500/15 blur-[120px]" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div className="flex flex-col gap-10">
          <SectionHeading
            tone="dark"
            eyebrow="فضای جلسات حضوری"
            title={
              <>
                جایی آرام، امن و <span className="text-sage-300">دلنشین</span> برای گفت‌وگو
              </>
            }
            description="دفتر ما با دقت طراحی شده تا از لحظه‌ی ورود، احساس آسودگی کنید. این‌جا قضاوتی نیست؛ فقط شنیدن، فهمیدن و همراهی."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="flex gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition hover:bg-white/[0.08]">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sage-300/15 text-sage-200">
                  <f.icon className="size-5" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="font-bold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-white/60">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative h-[560px] md:h-[640px]">
          <div className="calm-main absolute inset-x-[8%] top-[6%] bottom-[10%] overflow-hidden rounded-[2rem] [--ci:0%] [clip-path:inset(var(--ci)_round_2rem)]">
            <div data-speed="0.6" className="absolute -inset-y-[10%] inset-x-0">
              <Image src="/images/office-3.jpg" alt="اتاق مشاوره با فضای آرام" fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
            </div>
          </div>
          <div data-speed="1.6" className="absolute end-0 top-0 h-40 w-32 overflow-hidden rounded-3xl border-4 border-sage-900 shadow-2xl md:h-48 md:w-40">
            <Image src="/images/office-4.jpg" alt="" fill sizes="160px" className="object-cover" />
          </div>
          <div data-speed="2.2" className="absolute start-0 bottom-0 h-44 w-36 overflow-hidden rounded-3xl border-4 border-sage-900 shadow-2xl md:h-56 md:w-48">
            <Image src="/images/office-6.jpg" alt="" fill sizes="200px" className="object-cover" />
          </div>
          <div data-speed="1.2" className="absolute end-[2%] bottom-[4%] hidden md:block" dir="ltr">
            <div className="rounded-full bg-sage-900/80 p-1 backdrop-blur">
              <CircularText
                text="CALM • SAFE • CONFIDENTIAL • "
                spinDuration={22}
                size={128}
                fontSize={12}
                color="#cfe3d9"
                onHover="slowDown"
              >
                <span className="font-display text-2xl text-sage-200 italic">ds</span>
              </CircularText>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
