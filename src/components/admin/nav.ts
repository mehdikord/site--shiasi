import {
  BookOpenText,
  CalendarClock,
  FolderTree,
  GraduationCap,
  HeartHandshake,
  Images,
  LayoutDashboard,
  MessagesSquare,
  Newspaper,
  PhoneIncoming,
  Settings2,
  ShieldCheck,
  Shapes,
  Tags,
  type LucideIcon,
} from "lucide-react";

export type NavBadgeKey = "consultations" | "bookings";

export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: NavBadgeKey; exact?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

export const adminNav: NavGroup[] = [
  {
    label: "",
    items: [{ href: "/admins", label: "داشبورد", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "آموزش",
    items: [
      { href: "/admins/courses", label: "دوره‌ها", icon: GraduationCap },
      { href: "/admins/course-categories", label: "دسته‌بندی دوره‌ها", icon: FolderTree },
    ],
  },
  {
    label: "بلاگ",
    items: [
      { href: "/admins/articles", label: "مقالات", icon: Newspaper },
      { href: "/admins/article-categories", label: "دسته‌بندی مقالات", icon: Shapes },
      { href: "/admins/tags", label: "برچسب‌ها", icon: Tags },
    ],
  },
  {
    label: "محتوای سایت",
    items: [
      { href: "/admins/services", label: "خدمات", icon: HeartHandshake },
      { href: "/admins/testimonials", label: "نظرات مراجعان", icon: MessagesSquare },
      { href: "/admins/resume", label: "رزومه و افتخارات", icon: BookOpenText },
      { href: "/admins/media", label: "رسانه", icon: Images },
    ],
  },
  {
    label: "ارتباطات",
    items: [
      { href: "/admins/consultations", label: "درخواست‌های مشاوره", icon: PhoneIncoming, badge: "consultations" },
      { href: "/admins/bookings", label: "نوبت‌ها", icon: CalendarClock, badge: "bookings" },
    ],
  },
  {
    label: "سیستم",
    items: [
      { href: "/admins/admins", label: "مدیران", icon: ShieldCheck },
      { href: "/admins/settings", label: "تنظیمات سایت", icon: Settings2 },
    ],
  },
];
