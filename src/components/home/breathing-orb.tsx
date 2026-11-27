"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

/**
 * A tiny guided-breathing widget: the orb expands for 4s (inhale) and
 * contracts for 4s (exhale) while the label cross-fades.
 */
export function BreathingOrb({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ repeat: -1, defaults: { ease: "sine.inOut" } });
        tl.set(".bo-out", { autoAlpha: 0 })
          .to(".bo-core", { scale: 1, duration: 4 }, 0)
          .to(".bo-ring", { scale: 1.45, autoAlpha: 0, duration: 4, stagger: 0.6 }, 0)
          .to(".bo-in", { autoAlpha: 0, duration: 0.4 }, 3.6)
          .to(".bo-out", { autoAlpha: 1, duration: 0.4 }, 3.8)
          .to(".bo-core", { scale: 0.62, duration: 4 }, 4)
          .set(".bo-ring", { scale: 0.7, autoAlpha: 0.7 }, 4)
          .to(".bo-out", { autoAlpha: 0, duration: 0.4 }, 7.6)
          .to(".bo-in", { autoAlpha: 1, duration: 0.4 }, 7.8);
        gsap.set(".bo-core", { scale: 0.62 });
        gsap.set(".bo-ring", { scale: 0.7, autoAlpha: 0.7 });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root} className={cn("flex items-center gap-4", className)}>
      <div className="relative grid size-16 shrink-0 place-items-center">
        <span className="bo-ring absolute inset-0 rounded-full border border-sage-300" />
        <span className="bo-ring absolute inset-0 rounded-full border border-lavender-300" />
        <span className="bo-core size-full rounded-full bg-gradient-to-br from-sage-300 via-sage-400 to-lavender-300 shadow-[0_0_30px_rgba(120,170,150,0.55)]" />
      </div>
      <div className="relative h-11 min-w-28">
        <p className="bo-in absolute inset-0 flex flex-col justify-center">
          <span className="text-sm font-bold text-sage-900">دم عمیق…</span>
          <span className="text-[11px] text-sage-900/50">چهار ثانیه</span>
        </p>
        <p className="bo-out invisible absolute inset-0 flex flex-col justify-center">
          <span className="text-sm font-bold text-sage-900">آرام رها کن…</span>
          <span className="text-[11px] text-sage-900/50">چهار ثانیه</span>
        </p>
      </div>
    </div>
  );
}
