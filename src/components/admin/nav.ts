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

export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: NavBadgeKey; exact?: boolean; tourId?: string };
export type NavGroup = { label: string; items: NavItem[]; tourId?: string };

export const adminNav: NavGroup[] = [
  {
    label: "",
    items: [{ href: "/admins", label: "داشبورد", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "آموزش",
    tourId: "nav-group-education",
    items: [
      { href: "/admins/courses", label: "دوره‌ها", icon: GraduationCap },
      { href: "/admins/course-categories", label: "دسته‌بندی دوره‌ها", icon: FolderTree },
    ],
  },
  {
    label: "بلاگ",
    tourId: "nav-group-blog",
    items: [
      { href: "/admins/articles", label: "مقالات", icon: Newspaper },
      { href: "/admins/article-categories", label: "دسته‌بندی مقالات", icon: Shapes },
      { href: "/admins/tags", label: "برچسب‌ها", icon: Tags },
    ],
  },
  {
    label: "محتوای سایت",
    tourId: "nav-group-site",
    items: [
      { href: "/admins/services", label: "خدمات", icon: HeartHandshake },
      { href: "/admins/testimonials", label: "نظرات مراجعان", icon: MessagesSquare },
      { href: "/admins/resume", label: "رزومه و افتخارات", icon: BookOpenText },
      { href: "/admins/media", label: "رسانه", icon: Images },
    ],
  },
  {
    label: "ارتباطات",
    tourId: "nav-group-comms",
    items: [
      { href: "/admins/consultations", label: "درخواست‌های مشاوره", icon: PhoneIncoming, badge: "consultations", tourId: "nav-consultations" },
      { href: "/admins/bookings", label: "نوبت‌ها", icon: CalendarClock, badge: "bookings", tourId: "nav-bookings" },
    ],
  },
  {
    label: "سیستم",
    tourId: "nav-group-system",
    items: [
      { href: "/admins/admins", label: "مدیران", icon: ShieldCheck },
      { href: "/admins/settings", label: "تنظیمات سایت", icon: Settings2 },
    ],
  },
];
