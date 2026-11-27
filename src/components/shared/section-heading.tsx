import type { ReactNode } from "react";
import { Reveal } from "@/components/shared/reveal";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "start" | "center";
  tone?: "light" | "dark";
  className?: string;
  action?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  tone = "light",
  className,
  action,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <Reveal
      stagger={0.12}
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "mx-auto max-w-2xl items-center text-center",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold",
          dark ? "bg-white/10 text-sage-200" : "bg-sage-100 text-sage-700"
        )}
      >
        <span className={cn("size-1.5 rounded-full", dark ? "bg-sage-300" : "bg-sage-500")} />
        {eyebrow}
      </span>
      <h2
        className={cn(
          "text-3xl leading-[1.45] font-black text-balance md:text-4xl lg:text-[2.75rem]",
          dark ? "text-white" : "text-sage-950"
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("max-w-2xl text-base leading-8 md:text-lg", dark ? "text-white/70" : "text-sage-900/65")}>
          {description}
        </p>
      )}
      {action}
    </Reveal>
  );
}
