"use client";

import { useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, CornerDownLeft, X } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Ordered list of sentences (outcomes, audience...) with add/remove/reorder. */
export function ListInput({
  value,
  onChange,
  placeholder = "مورد جدید را بنویسید و Enter بزنید",
  max = 20,
  maxLength = 300,
  invalid,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  max?: number;
  maxLength?: number;
  invalid?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim().slice(0, maxLength);
    if (v && value.length < max && !value.includes(v)) onChange([...value, v]);
    setDraft("");
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      add();
    }
  };
  const iconBtn = "grid size-7 place-items-center rounded-lg text-sage-500 transition hover:bg-white hover:text-sage-900 disabled:pointer-events-none disabled:opacity-30";

  return (
    <div className={cn("overflow-hidden rounded-xl border border-sage-900/10 bg-white", invalid && "border-destructive")}>
      {value.length > 0 && (
        <ol className="divide-y divide-sage-900/[0.05]">
          {value.map((v, i) => (
            <li key={`${i}-${v}`} className="group flex items-start gap-2 bg-sage-50/40 py-1.5 ps-3 pe-1.5">
              <span className="mt-1.5 grid size-5 shrink-0 place-items-center rounded-full bg-sage-100 text-[10px] font-bold text-sage-700">{toFa(i + 1)}</span>
              <textarea
                rows={1}
                value={v}
                maxLength={maxLength}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value.replace(/\s*\n\s*/g, " ") : x)))}
                onBlur={(e) => !e.target.value.trim() && onChange(value.filter((_, j) => j !== i))}
                className="min-w-0 flex-1 resize-none bg-transparent py-1 text-sm leading-6 text-sage-950 outline-none [field-sizing:content]"
                aria-label={`مورد ${i + 1}`}
              />
              <div className="mt-0.5 flex shrink-0 items-center opacity-60 transition group-focus-within:opacity-100 group-hover:opacity-100">
                <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="انتقال به بالا">
                  <ArrowUp className="size-3.5" />
                </button>
                <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="انتقال به پایین">
                  <ArrowDown className="size-3.5" />
                </button>
                <button type="button" className={cn(iconBtn, "hover:text-rose-600")} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="حذف">
                  <X className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      {value.length < max && (
        <div className="flex items-center gap-2 px-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            onBlur={add}
            maxLength={maxLength}
            placeholder={placeholder}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-sage-900/35"
          />
          <CornerDownLeft className="size-4 text-sage-900/25" aria-hidden />
        </div>
      )}
    </div>
  );
}
