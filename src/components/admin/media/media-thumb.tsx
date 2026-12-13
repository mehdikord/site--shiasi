"use client";

import Image from "next/image";
import { FileAudio, FileText, Film } from "lucide-react";
import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";

export function MediaThumb({ item, className, sizes = "220px" }: { item: Pick<MediaItem, "kind" | "url" | "alt" | "fileName" | "extension">; className?: string; sizes?: string }) {
  if (item.kind === "image") {
    return (
      <div className={cn("relative overflow-hidden bg-[repeating-conic-gradient(#f3f1ec_0%_25%,#fff_0%_50%)] bg-[length:16px_16px]", className)}>
        <Image src={item.url} alt={item.alt ?? item.fileName} fill sizes={sizes} className="object-cover" unoptimized={item.extension === "gif"} />
      </div>
    );
  }
  const Icon = item.kind === "video" ? Film : item.kind === "audio" ? FileAudio : FileText;
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-gradient-to-br from-sage-800 to-sage-950 text-sage-100", className)}>
      {item.kind === "video" && (
        <video src={`${item.url}#t=0.5`} preload="metadata" muted playsInline className="absolute inset-0 size-full object-cover opacity-80" />
      )}
      <span className="relative flex flex-col items-center gap-1">
        <Icon className="size-7 drop-shadow" strokeWidth={1.5} />
        <span className="rounded bg-black/30 px-1.5 text-[10px] font-bold uppercase tracking-wider">{item.extension}</span>
      </span>
    </div>
  );
}
