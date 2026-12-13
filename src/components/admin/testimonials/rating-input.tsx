"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

/** 1–5 star picker (radio group semantics, keyboard accessible). */
export function RatingInput({ value, onChange, id }: { value: number; onChange: (v: number) => void; id?: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div id={id} role="radiogroup" aria-label="امتیاز" className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${toFa(n)} ستاره`}
          tabIndex={value === n || (!value && n === 1) ? 0 : -1}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") onChange(Math.min(5, (value || 0) + 1));
            if (e.key === "ArrowRight" || e.key === "ArrowDown") onChange(Math.max(1, (value || 2) - 1));
          }}
          className="grid size-9 place-items-center rounded-lg transition hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-sage-500/30 focus-visible:outline-none"
        >
          <Star className={cn("size-6 transition", n <= shown ? "fill-amber-400 text-amber-400" : "text-sage-900/20")} />
        </button>
      ))}
      <span className="ms-2 text-sm font-semibold text-sage-900/60 tabular-nums">{toFa(value)} از ۵</span>
    </div>
  );
}
