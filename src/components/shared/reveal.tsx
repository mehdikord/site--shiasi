"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Animate direct children one after another instead of the wrapper as a whole. */
  stagger?: number;
  y?: number;
  blur?: number;
  delay?: number;
  as?: "div" | "section" | "ul" | "ol";
};

/**
 * Gentle fade-up reveal on scroll, powered by GSAP ScrollTrigger.
 */
export function Reveal({ children, className, stagger, y = 40, blur = 8, delay = 0, as = "div" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets = stagger ? Array.from(el.children) : el;
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y, filter: `blur(${blur}px)` },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.1,
            delay,
            ease: "power3.out",
            stagger: stagger ?? 0,
            clearProps: "filter",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  const Tag = as as "div";
  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
