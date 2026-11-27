"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import BlurText from "@/components/reactbits/BlurText";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type PageHeroProps = {
  title: string;
  description?: string;
  image: string;
  eyebrow?: string;
  crumbs?: { href?: string; label: string }[];
  children?: ReactNode;
};

/** Image-led banner used at the top of every inner page. */
export function PageHero({ title, description, image, eyebrow, crumbs = [], children }: PageHeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".ph-media", { scale: 1.18 }, { scale: 1, duration: 2.2, ease: "power3.out" });
        gsap.fromTo(".ph-frame", { "--py": "8%", "--px": "6%" }, { "--py": "0%", "--px": "0%", duration: 1.6, ease: "power3.inOut" });
        gsap.from(".ph-fade", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.12, delay: 0.5, ease: "power3.out" });
        gsap.to(".ph-media-wrap", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="container-x pt-24 md:pt-28">
      <div className="ph-frame [--px:0%] [--py:0%] [clip-path:inset(var(--py)_var(--px)_round_2.5rem)] relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[2.5rem] md:min-h-[460px]">
        <div className="ph-media-wrap absolute inset-0 -z-10">
          <Image src={image} alt="" fill preload sizes="100vw" className="ph-media object-cover" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sage-950/85 via-sage-950/35 to-sage-950/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-sage-950/40 to-transparent" />

        <div className="flex flex-col gap-4 p-7 text-white md:p-12">
          {crumbs.length > 0 && (
            <nav aria-label="مسیر صفحه" className="ph-fade flex flex-wrap items-center gap-1.5 text-xs text-white/70">
              <Link href="/" className="hover:text-white">
                خانه
              </Link>
              {crumbs.map((c) => (
                <span key={c.label} className="flex items-center gap-1.5">
                  <ChevronLeft className="size-3.5" />
                  {c.href ? (
                    <Link href={c.href} className="hover:text-white">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-white">{c.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          {eyebrow && (
            <span className="ph-fade w-fit rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md">
              {eyebrow}
            </span>
          )}
          <BlurText
            text={title}
            animateBy="words"
            direction="bottom"
            delay={90}
            tag="h1"
            className="max-w-3xl text-3xl leading-[1.5] font-black md:text-5xl md:leading-[1.4]"
          />
          {description && (
            <p className="ph-fade max-w-2xl text-sm leading-8 text-white/80 md:text-base">{description}</p>
          )}
          {children && <div className="ph-fade">{children}</div>}
        </div>
      </div>
    </section>
  );
}
