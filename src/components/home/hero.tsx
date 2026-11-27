"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, CalendarCheck, Leaf, PlayCircle, ShieldCheck, Sparkles } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Aurora from "@/components/reactbits/Aurora";
import SplitText from "@/components/reactbits/SplitText";
import BlurText from "@/components/reactbits/BlurText";
import Magnet from "@/components/reactbits/Magnet";
import ShinyText from "@/components/reactbits/ShinyText";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/data/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const floats = [
  { src: "/images/meditation.jpg", cls: "top-[17%] right-[4%] w-44 aspect-[3/4] rotate-[5deg]", depth: 28, out: { x: 260, y: -160 } },
  { src: "/images/counseling.jpg", cls: "top-[54%] right-[11%] w-40 aspect-square -rotate-[4deg]", depth: 18, out: { x: 220, y: 140 } },
  { src: "/images/flowers.jpg", cls: "top-[19%] left-[5%] w-40 aspect-[4/5] -rotate-[6deg]", depth: 24, out: { x: -260, y: -150 } },
  { src: "/images/office-2.jpg", cls: "top-[55%] left-[11%] w-48 aspect-[4/3] rotate-[3deg]", depth: 14, out: { x: -240, y: 160 } },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 768px)",
          mobile: "(max-width: 767px)",
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desktop, motion } = ctx.conditions as { desktop: boolean; motion: boolean };
          const startClip = desktop
            ? { "--ct": "66%", "--cx": "34%", "--cb": "5%", "--cr": "32px" }
            : { "--ct": "70%", "--cx": "6%", "--cb": "4%", "--cr": "24px" };
          const fullClip = { "--ct": "0%", "--cx": "0%", "--cb": "0%", "--cr": "0px" };
          gsap.set(".hero-reveal", startClip);

          if (!motion) {
            gsap.set(".hero-reveal", fullClip);
            gsap.set([".hero-copy", ".hero-float", ".hero-hint"], { autoAlpha: 0 });
            gsap.set(".hero-overlay", { autoAlpha: 1 });
            return;
          }

          // Entrance
          gsap.from(".hero-float-in", {
            autoAlpha: 0,
            scale: 0.8,
            y: 60,
            duration: 1.6,
            stagger: 0.12,
            delay: 0.3,
            ease: "expo.out",
          });
          gsap.from(".hero-reveal-in", { yPercent: 30, autoAlpha: 0, duration: 1.6, delay: 0.6, ease: "expo.out" });
          gsap.from(".hero-fade", { autoAlpha: 0, y: 24, duration: 1.2, stagger: 0.1, delay: 0.9, ease: "power3.out" });

          // Scroll-driven story
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".hero-pin",
              start: "top top",
              end: "+=160%",
              scrub: 1,
              pin: true,
              anticipatePin: 1,
            },
          });

          tl.to(".hero-copy", { yPercent: -35, autoAlpha: 0, scale: 0.94, filter: "blur(10px)", duration: 0.5 }, 0)
            .to(".hero-hint", { autoAlpha: 0, duration: 0.15 }, 0)
            .to(".hero-reveal", { ...fullClip, duration: 1 }, 0)
            .fromTo(".hero-reveal-img", { scale: 1.35 }, { scale: 1, duration: 1 }, 0)
            .to(".hero-aurora", { autoAlpha: 0, duration: 0.6 }, 0.2)
            .fromTo(".hero-overlay", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 0.75)
            .to({}, { duration: 0.25 });

          if (desktop) {
            gsap.utils.toArray<HTMLElement>(".hero-float").forEach((el, i) => {
              const o = floats[i].out;
              tl.to(el, { x: o.x, y: o.y, rotate: i % 2 ? -14 : 14, autoAlpha: 0, duration: 0.6 }, 0);
            });

            // Gentle pointer parallax on the collage
            const movers = gsap.utils.toArray<HTMLElement>(".hero-float-mouse").map((el, i) => ({
              x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
              y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
              depth: floats[i].depth,
            }));
            const onMove = (e: PointerEvent) => {
              const nx = e.clientX / window.innerWidth - 0.5;
              const ny = e.clientY / window.innerHeight - 0.5;
              movers.forEach((m) => {
                m.x(nx * m.depth * 2);
                m.y(ny * m.depth * 2);
              });
            };
            window.addEventListener("pointermove", onMove);
            return () => window.removeEventListener("pointermove", onMove);
          }
        }
      );

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-label="معرفی" className="relative">
      <div className="hero-pin relative h-svh min-h-[640px] w-full overflow-hidden bg-background">
        {/* Soft aurora light */}
        <div className="hero-aurora pointer-events-none absolute inset-x-0 top-0 h-[75%] opacity-80">
          <Aurora
            colorStops={["#b9d6c9", "#d9cdee", "#efe3cf"]}
            amplitude={0.8}
            blend={0.6}
            speed={0.45}
            lightMode
            mouseInteraction={false}
          />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_85%)]" />
        <div aria-hidden="true" className="animate-breathe pointer-events-none absolute top-[22%] left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-sage-200/50 blur-[90px]" />

        {/* Floating collage (desktop) */}
        {floats.map((f, i) => (
          <div key={f.src} className={`hero-float absolute hidden lg:block ${f.cls}`}>
            <div className="hero-float-mouse h-full w-full">
              <div className="hero-float-in h-full w-full">
                <div
                  className="animate-float-soft relative h-full w-full overflow-hidden rounded-[1.75rem] border-[6px] border-white shadow-[0_30px_60px_-30px_rgba(30,58,58,0.45)]"
                  style={{ animationDelay: `${i * 0.8}s` }}
                >
                  <Image src={f.src} alt="" fill sizes="200px" className="object-cover" />
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Copy */}
        <div className="hero-copy relative z-10 container-x flex flex-col items-center pt-28 text-center md:pt-32">
          <span className="hero-fade inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white/70 px-4 py-1.5 text-xs font-semibold text-sage-700 backdrop-blur-md md:text-sm">
            <Leaf className="size-4 text-sage-500" />
            <ShinyText text={site.title} color="#4e7a6f" shineColor="#c9b8ea" speed={3} />
          </span>

          <SplitText
            text={site.name}
            tag="h1"
            splitType="words"
            effect="blur"
            trigger="load"
            delay={160}
            duration={1.4}
            className="mt-5 text-[2.6rem] leading-[1.35] font-black text-sage-950 sm:text-6xl lg:text-7xl"
          />

          <BlurText
            text={site.slogan}
            animateBy="words"
            direction="bottom"
            trigger="load"
            delay={140}
            className="mt-3 justify-center text-lg font-medium text-sage-700 md:text-2xl"
          />

          <p className="hero-fade mt-4 max-w-xl text-sm leading-7 text-sage-900/60 md:text-base md:leading-8">
            روانشناسی بالینی، مشاوره و روان‌درمانی در فضایی امن، محرمانه و همدلانه؛ حضوری در تهران و آنلاین در هر کجای جهان.
          </p>

          <div className="hero-fade mt-7 flex flex-wrap items-center justify-center gap-3">
            <Magnet padding={60} magnetStrength={4}>
              <Button asChild className="h-13 rounded-full bg-sage-700 px-7 text-base shadow-[0_14px_30px_-12px_rgba(48,90,80,0.6)] hover:bg-sage-800">
                <Link href="/contact#booking">
                  <CalendarCheck className="size-5" />
                  رزرو نوبت مشاوره
                </Link>
              </Button>
            </Magnet>
            <Button asChild variant="outline" className="h-13 rounded-full border-sage-200 bg-white/70 px-6 text-base text-sage-800 backdrop-blur hover:bg-white">
              <Link href="/courses">
                <PlayCircle className="size-5" />
                دوره‌های تخصصی
              </Link>
            </Button>
          </div>
        </div>

        {/* Expanding image window */}
        <div
          className="hero-reveal absolute inset-0 z-20 [clip-path:inset(var(--ct)_var(--cx)_var(--cb)_var(--cx)_round_var(--cr))]"
          style={{ "--ct": "66%", "--cx": "34%", "--cb": "5%", "--cr": "32px" } as CSSProperties}
        >
          <div className="hero-reveal-in absolute inset-0">
            <Image
              src="/images/hero-lake.jpg"
              alt="منظره‌ی آرام دریاچه و کوهستان"
              fill
              preload
              sizes="100vw"
              className="hero-reveal-img object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-sage-950/80 via-sage-950/25 to-sage-950/20" />
          </div>

          <div className="hero-overlay invisible absolute inset-0 flex items-end opacity-0">
            <div className="container-x grid gap-8 pb-14 text-white md:grid-cols-[1.3fr_1fr] md:items-end md:pb-20">
              <div>
                <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold backdrop-blur-md">
                  <Sparkles className="size-4" />
                  نفس بکش؛ این‌جا جای امنی است
                </span>
                <h2 className="text-3xl leading-[1.5] font-black md:text-5xl md:leading-[1.35]">
                  فضایی امن برای شنیده‌شدن،
                  <br />
                  <span className="text-sage-200">فهمیده‌شدن و دوباره ساختن.</span>
                </h2>
              </div>
              <div className="flex flex-col gap-4 md:items-end">
                <p className="max-w-md text-sm leading-8 text-white/80 md:text-base md:text-left">
                  هر مسیری با یک گفت‌وگو آغاز می‌شود. ما در کنار شما هستیم تا با علم، همدلی و حوصله، راه آرامش را با هم پیدا کنیم.
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {["محرمانگی کامل", "رویکردهای علمی", "حضوری و آنلاین"].map((t) => (
                    <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur">
                      <ShieldCheck className="size-3.5" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="hero-hint pointer-events-none absolute bottom-[calc(5%+1rem)] left-1/2 z-30 hidden -translate-x-1/2 md:block">
          <span className="flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs font-medium text-sage-800 shadow-lg backdrop-blur">
            <ArrowDown className="size-3.5 animate-bounce" />
            اسکرول کنید
          </span>
        </div>
      </div>
    </section>
  );
}
