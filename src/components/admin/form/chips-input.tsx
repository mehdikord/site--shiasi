"use client";

import { useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Editable list of short strings (features, outcomes, keywords...). */
export function ChipsInput({
  value,
  onChange,
  placeholder = "بنویسید و Enter بزنید",
  max = 30,
  maxLength = 200,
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
    if (!v || value.includes(v) || value.length >= max) return setDraft("");
    onChange([...value, v]);
    setDraft("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border border-sage-900/10 bg-white p-1.5 transition focus-within:border-sage-500 focus-within:ring-3 focus-within:ring-sage-500/15",
        invalid && "border-destructive"
      )}
    >
      {value.map((v, i) => (
        <span key={`${v}-${i}`} className="flex max-w-full items-center gap-1 rounded-lg bg-sage-50 py-1 ps-2.5 pe-1 text-[13px] text-sage-900 ring-1 ring-sage-900/[0.06]">
          <span className="truncate">{v}</span>
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-5 place-items-center rounded-md text-sage-500 hover:bg-white hover:text-rose-600" aria-label={`حذف ${v}`}>
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        onBlur={add}
        placeholder={value.length >= max ? "" : placeholder}
        disabled={value.length >= max}
        className="h-7 min-w-32 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-sage-900/35"
      />
      {draft && (
        <button type="button" onClick={add} className="grid size-7 place-items-center rounded-lg bg-sage-700 text-white" aria-label="افزودن">
          <Plus className="size-4" />
        </button>
      )}
    </div>
  );
}
