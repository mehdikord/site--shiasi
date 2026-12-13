"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, Folder, FolderOpen, HardDrive } from "lucide-react";
import type { MediaFolderItem } from "@/lib/media";
import { cn } from "@/lib/utils";

export function FolderTree({ folders, activeId, onSelect }: { folders: MediaFolderItem[]; activeId: number | null; onSelect: (id: number | null) => void }) {
  const byParent = useMemo(() => {
    const m = new Map<number | null, MediaFolderItem[]>();
    for (const f of folders) m.set(f.parentId, [...(m.get(f.parentId) ?? []), f]);
    for (const list of m.values()) list.sort((a, b) => a.name.localeCompare(b.name, "fa"));
    return m;
  }, [folders]);

  // Keep ancestors of the active folder expanded.
  const ancestors = useMemo(() => {
    const s = new Set<number>();
    let cur = folders.find((f) => f.id === activeId);
    while (cur?.parentId) {
      s.add(cur.parentId);
      cur = folders.find((f) => f.id === cur!.parentId);
    }
    return s;
  }, [folders, activeId]);
  const [open, setOpen] = useState<Set<number>>(new Set());

  const render = (parent: number | null, depth: number) =>
    (byParent.get(parent) ?? []).map((f) => {
      const hasChildren = byParent.has(f.id);
      const expanded = open.has(f.id) || ancestors.has(f.id);
      const active = activeId === f.id;
      return (
        <li key={f.id}>
          <div className={cn("group flex h-9 items-center gap-1 rounded-lg pe-2 text-[13px] transition", active ? "bg-sage-800 text-white" : "text-sage-900/80 hover:bg-sage-900/[0.04]")} style={{ paddingInlineStart: 4 + depth * 14 }}>
            <button
              type="button"
              onClick={() =>
                setOpen((s) => {
                  const n = new Set(s);
                  if (n.has(f.id)) n.delete(f.id);
                  else n.add(f.id);
                  return n;
                })
              }
              className={cn("grid size-6 place-items-center rounded-md", !hasChildren && "invisible")}
              aria-label={expanded ? "بستن" : "باز کردن"}
            >
              <ChevronLeft className={cn("size-3.5 transition-transform", expanded && "-rotate-90")} />
            </button>
            <button type="button" onClick={() => onSelect(f.id)} className="flex min-w-0 flex-1 items-center gap-2 text-start">
              {active || expanded ? <FolderOpen className="size-4 shrink-0 opacity-80" /> : <Folder className="size-4 shrink-0 opacity-70" />}
              <span className="truncate">{f.name}</span>
            </button>
          </div>
          {hasChildren && expanded && <ul>{render(f.id, depth + 1)}</ul>}
        </li>
      );
    });

  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-white p-2 ring-1 ring-sage-900/[0.07]">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn("flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] font-semibold transition", activeId === null ? "bg-sage-800 text-white" : "text-sage-900 hover:bg-sage-900/[0.04]")}
      >
        <HardDrive className="size-4" />
        همه‌ی پوشه‌ها (ریشه)
      </button>
      <ul className="max-h-[60svh] overflow-y-auto">{render(null, 0)}</ul>
      {!folders.length && <p className="px-3 py-2 text-xs text-sage-900/45">هنوز پوشه‌ای ساخته نشده است.</p>}
    </div>
  );
}
