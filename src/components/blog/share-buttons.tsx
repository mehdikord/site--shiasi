"use client";

import { Link2 } from "lucide-react";
import { toast } from "sonner";
import { TelegramIcon, LinkedinIcon } from "@/components/shared/social-icons";

export function ShareButtons({ title }: { title: string }) {
  const share = (network: "telegram" | "linkedin") => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(title);
    const href =
      network === "telegram"
        ? `https://t.me/share/url?url=${url}&text=${text}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("لینک مقاله کپی شد");
    } catch {
      toast.error("کپی لینک ممکن نشد");
    }
  };

  const cls =
    "grid size-10 place-items-center rounded-full border border-sage-200 bg-white text-sage-700 transition hover:border-sage-500 hover:bg-sage-50";

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-sage-900/55">اشتراک‌گذاری:</span>
      <button type="button" onClick={() => share("telegram")} className={cls} aria-label="اشتراک در تلگرام">
        <TelegramIcon className="size-4" />
      </button>
      <button type="button" onClick={() => share("linkedin")} className={cls} aria-label="اشتراک در لینکدین">
        <LinkedinIcon className="size-4" />
      </button>
      <button type="button" onClick={copy} className={cls} aria-label="کپی لینک">
        <Link2 className="size-4" />
      </button>
    </div>
  );
}
