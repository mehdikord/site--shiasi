import { credentialIconLabel } from "@/lib/labels";

/** Serializable field/column configuration for the résumé lists (shared client + server). */
export type ResumeKind = "education" | "experience" | "credentials" | "honors" | "stats";

export type ResumeField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "select";
  required?: boolean;
  maxLength?: number;
  hint?: string;
  placeholder?: string;
  ltr?: boolean;
  options?: { value: string; label: string }[];
  half?: boolean;
};

export type ResumeConfig = {
  kind: ResumeKind;
  tab: string;
  singular: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  /** Column keys shown in the table (first one is the primary column). */
  columns: { key: string; label: string; className?: string }[];
  fields: ResumeField[];
};

const sortField: ResumeField = { key: "sortOrder", label: "ترتیب نمایش", type: "number", hint: "عدد کوچک‌تر، زودتر نمایش داده می‌شود.", half: true };

export const RESUME_CONFIG: Record<ResumeKind, ResumeConfig> = {
  education: {
    kind: "education",
    tab: "تحصیلات",
    singular: "سابقه‌ی تحصیلی",
    description: "مدارک و دوره‌های تحصیلی که در صفحه‌ی «درباره‌ی من» نمایش داده می‌شوند.",
    emptyTitle: "هنوز سابقه‌ی تحصیلی ثبت نشده",
    emptyDescription: "مقاطع تحصیلی و دانشگاه‌ها را اضافه کنید.",
    columns: [
      { key: "title", label: "عنوان" },
      { key: "place", label: "محل تحصیل" },
      { key: "year", label: "سال" },
    ],
    fields: [
      { key: "title", label: "عنوان مدرک", type: "text", required: true, maxLength: 255, placeholder: "دکترای روان‌شناسی بالینی" },
      { key: "place", label: "دانشگاه / مؤسسه", type: "text", maxLength: 255 },
      { key: "year", label: "سال", type: "text", required: true, maxLength: 50, placeholder: "۱۳۹۵", half: true },
      sortField,
    ],
  },
  experience: {
    kind: "experience",
    tab: "سوابق کاری",
    singular: "سابقه‌ی کاری",
    description: "سوابق حرفه‌ای و بالینی.",
    emptyTitle: "هنوز سابقه‌ی کاری ثبت نشده",
    emptyDescription: "سوابق کاری و بالینی را اضافه کنید.",
    columns: [
      { key: "title", label: "عنوان" },
      { key: "period", label: "بازه‌ی زمانی" },
    ],
    fields: [
      { key: "title", label: "عنوان / سمت", type: "text", required: true, maxLength: 255 },
      { key: "period", label: "بازه‌ی زمانی", type: "text", required: true, maxLength: 50, placeholder: "۱۳۹۸ تاکنون", half: true },
      sortField,
      { key: "description", label: "توضیحات", type: "textarea", maxLength: 3000 },
    ],
  },
  credentials: {
    kind: "credentials",
    tab: "مجوزها و عضویت‌ها",
    singular: "مجوز / عضویت",
    description: "پروانه‌ها، عضویت در انجمن‌ها و گواهی‌نامه‌ها.",
    emptyTitle: "هنوز موردی ثبت نشده",
    emptyDescription: "پروانه‌ی نظام روان‌شناسی، عضویت‌ها و گواهی‌ها را اضافه کنید.",
    columns: [
      { key: "title", label: "عنوان" },
      { key: "detail", label: "جزئیات" },
      { key: "icon", label: "آیکن" },
    ],
    fields: [
      { key: "title", label: "عنوان", type: "text", required: true, maxLength: 255 },
      { key: "detail", label: "جزئیات", type: "text", maxLength: 255, placeholder: "مثلاً شماره‌ی پروانه یا سال عضویت" },
      { key: "icon", label: "آیکن", type: "select", required: true, half: true, options: Object.entries(credentialIconLabel).map(([value, label]) => ({ value, label })) },
      sortField,
    ],
  },
  honors: {
    kind: "honors",
    tab: "افتخارات",
    singular: "افتخار",
    description: "جوایز، مقالات و افتخارات علمی.",
    emptyTitle: "هنوز افتخاری ثبت نشده",
    emptyDescription: "جوایز و دستاوردهای علمی را اضافه کنید.",
    columns: [
      { key: "title", label: "عنوان" },
      { key: "year", label: "سال" },
    ],
    fields: [
      { key: "title", label: "عنوان", type: "text", required: true, maxLength: 255 },
      { key: "year", label: "سال", type: "text", required: true, maxLength: 50, half: true },
      sortField,
    ],
  },
  stats: {
    kind: "stats",
    tab: "آمار",
    singular: "آمار",
    description: "اعداد شاخص (مثلاً سال‌های تجربه یا تعداد مراجعان) که در سایت با انیمیشن شمارش نمایش داده می‌شوند.",
    emptyTitle: "هنوز آماری ثبت نشده",
    emptyDescription: "مثلاً «۱۲+ سال تجربه‌ی بالینی».",
    columns: [
      { key: "label", label: "عنوان" },
      { key: "value", label: "مقدار" },
    ],
    fields: [
      { key: "label", label: "عنوان", type: "text", required: true, maxLength: 150, placeholder: "سال تجربه‌ی بالینی" },
      { key: "value", label: "عدد", type: "number", required: true, half: true, ltr: true },
      { key: "suffix", label: "پسوند", type: "text", maxLength: 10, half: true, placeholder: "+ یا ٪", hint: "بعد از عدد نمایش داده می‌شود." },
      sortField,
    ],
  },
};

export const RESUME_KINDS = Object.keys(RESUME_CONFIG) as ResumeKind[];

export type ResumeRow = { id: number; values: Record<string, string | number | null> };
