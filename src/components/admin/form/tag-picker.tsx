"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { Plus, Tag, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Multi-select of tag names with suggestions; unknown names are created on save. */
export function TagPicker({
  value,
  onChange,
  suggestions,
  max = 15,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  suggestions: string[];
  max?: number;
}) {
  const [draft, setDraft] = useState("");
  const [focus, setFocus] = useState(false);
  const q = draft.trim();
  const matches = useMemo(
    () => suggestions.filter((s) => !value.includes(s) && (!q || s.includes(q))).slice(0, 8),
    [suggestions, value, q]
  );
  const exists = suggestions.includes(q) || value.includes(q);

  const add = (name: string) => {
    const v = name.trim().slice(0, 100);
    if (v && !value.includes(v) && value.length < max) onChange([...value, v]);
    setDraft("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === "،") {
      e.preventDefault();
      if (q) add(q);
    } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
  };

  return (
    <div className="relative">
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border border-sage-900/10 bg-white p-1.5 focus-within:border-sage-500 focus-within:ring-3 focus-within:ring-sage-500/15">
        {value.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-lg bg-lavender-100 py-1 ps-2.5 pe-1 text-[13px] text-lavender-700">
            #{t}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} className="grid size-5 place-items-center rounded-md hover:bg-white" aria-label={`حذف ${t}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          placeholder={value.length >= max ? "" : "برچسب را بنویسید..."}
          disabled={value.length >= max}
          className="h-7 min-w-28 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-sage-900/35"
          aria-label="افزودن برچسب"
        />
      </div>
      {focus && (matches.length > 0 || (q && !exists)) && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-xl bg-white p-1 shadow-lg ring-1 ring-sage-900/10" role="listbox">
          {q && !exists && (
            <li>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => add(q)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-sage-800 hover:bg-sage-50">
                <Plus className="size-4" /> ساخت برچسب «{q}»
              </button>
            </li>
          )}
          {matches.map((s) => (
            <li key={s}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => add(s)} className={cn("flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-sage-900 hover:bg-sage-50")}>
                <Tag className="size-3.5 text-sage-400" /> {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
