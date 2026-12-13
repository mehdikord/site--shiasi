import type { BadgeTone } from "@/components/admin/status-badge";

export const courseLevelLabel = { beginner: "مقدماتی", intermediate: "متوسط", advanced: "پیشرفته" } as const;
export const courseFormatLabel = { video: "ویدیویی", live_online: "آنلاین زنده", in_person: "حضوری" } as const;
export const bookingModeLabel = { in_person: "حضوری", online: "آنلاین" } as const;

export const bookingStatusMeta: Record<"pending" | "confirmed" | "cancelled" | "completed", { label: string; tone: BadgeTone }> = {
  pending: { label: "در انتظار تأیید", tone: "amber" },
  confirmed: { label: "تأیید شده", tone: "green" },
  cancelled: { label: "لغو شده", tone: "red" },
  completed: { label: "برگزار شد", tone: "gray" },
};

export const consultationStatusMeta: Record<"pending" | "contacted" | "closed", { label: string; tone: BadgeTone }> = {
  pending: { label: "در انتظار تماس", tone: "amber" },
  contacted: { label: "تماس گرفته شد", tone: "blue" },
  closed: { label: "بسته شده", tone: "gray" },
};

export const serviceIconLabel = {
  brain: "مغز (بالینی)",
  user: "فرد",
  heart: "قلب",
  home: "دفتر / خانه",
  video: "ویدیو (آنلاین)",
  graduation: "آموزش",
  users: "خانواده / گروه",
  baby: "کودک",
} as const;

export const credentialIconLabel = {
  badge: "نشان تأیید",
  users: "انجمن / عضویت",
  award: "جایزه",
  certificate: "گواهی‌نامه",
  heart: "قلب",
  graduation: "آموزشی",
} as const;
