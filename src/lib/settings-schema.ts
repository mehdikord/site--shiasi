import { z } from "zod";

/**
 * Site settings are stored as one JSON row per group in the `settings` table.
 * Every group has a zod schema (used for validation in the admin panel) and
 * defaults (used until the admin saves the group for the first time).
 */
const str = (max: number) => z.string().trim().max(max);
const optUrl = z.union([z.literal(""), z.url("آدرس معتبر نیست")]);

export const generalSchema = z.object({
  siteName: str(100).min(2, "نام سایت الزامی است"),
  latinName: str(100),
  brand: str(50),
  siteTitle: str(150),
  slogan: str(200),
  description: str(500),
  instructorName: str(100),
  instructorBio: str(600),
});

export const contactSchema = z.object({
  phone: str(30),
  phoneHref: str(40),
  mobile: str(30),
  mobileHref: str(40),
  whatsappHref: optUrl,
  email: z.union([z.literal(""), z.email("ایمیل معتبر نیست")]),
  address: str(400),
  addressNote: str(300),
  mapLat: z.coerce.number().min(-90).max(90),
  mapLng: z.coerce.number().min(-180).max(180),
  hours: z.array(z.object({ day: str(60).min(1), time: str(60).min(1) })).max(10),
});

export const socialKeys = ["instagram", "telegram", "linkedin", "youtube"] as const;
export type SocialKey = (typeof socialKeys)[number];

export const socialsSchema = z.object({
  items: z
    .array(
      z.object({
        key: z.enum(socialKeys),
        name: str(40),
        handle: str(80),
        href: optUrl,
        enabled: z.boolean(),
      })
    )
    .max(socialKeys.length),
});

export const aboutSchema = z.object({
  bio: str(5000),
  licenseNumber: str(40),
  approaches: z.array(str(60).min(1)).max(20),
  quote: str(500),
});

export const seoSchema = z.object({
  keywords: z.array(str(60).min(1)).max(30),
  titleTemplate: str(60),
});

export const downloadsSchema = z.object({
  linkTtlHours: z.coerce.number().int().min(1, "حداقل ۱ ساعت").max(168, "حداکثر ۱۶۸ ساعت (یک هفته)"),
  maxIpsPerLink: z.coerce.number().int().min(1).max(20),
  deliveryMode: z.enum(["proxy", "redirect"]),
});

export const bookingSchema = z.object({
  enabled: z.boolean(),
  slots: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "ساعت باید به شکل HH:mm باشد")).min(1).max(24),
  closedWeekdays: z.array(z.number().int().min(0).max(6)).max(6),
  daysAhead: z.coerce.number().int().min(1).max(60),
});

export const settingsSchemas = {
  general: generalSchema,
  contact: contactSchema,
  socials: socialsSchema,
  about: aboutSchema,
  seo: seoSchema,
  downloads: downloadsSchema,
  booking: bookingSchema,
} as const;

export type SettingsGroup = keyof typeof settingsSchemas;
export type Settings = { [K in SettingsGroup]: z.infer<(typeof settingsSchemas)[K]> };

export const defaultSettings: Settings = {
  general: {
    siteName: "دکتر یاسمن شیاسی",
    latinName: "Dr. Yasaman Shiasi",
    brand: "drshiasi",
    siteTitle: "روانشناس بالینی و روان‌درمانگر",
    slogan: "آرامش، از شناخت آغاز می‌شود",
    description:
      "مرکز روانشناسی بالینی، مشاوره و روان‌درمانی دکتر یاسمن شیاسی؛ جلسات حضوری و آنلاین، دوره‌های تخصصی روانشناسی و همراهی حرفه‌ای در مسیر سلامت روان.",
    instructorName: "دکتر یاسمن شیاسی",
    instructorBio:
      "دکتری تخصصی روانشناسی بالینی، روان‌درمانگر با بیش از ۱۵ سال تجربه‌ی بالینی و مدرس رسمی دوره‌های آموزش مداوم.",
  },
  contact: {
    phone: "۰۲۱-۲۲۰۰ ۴۵ ۶۷",
    phoneHref: "tel:+982122004567",
    mobile: "۰۹۱۲ ۳۴۵ ۶۷۸۹",
    mobileHref: "tel:+989123456789",
    whatsappHref: "https://wa.me/989123456789",
    email: "info@drshiasi.ir",
    address: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه نیلوفر، پلاک ۱۲، طبقه سوم",
    addressNote: "پارکینگ عمومی در ۵۰ متری · دسترسی آسان با مترو (ایستگاه میرداماد)",
    mapLat: 35.7559,
    mapLng: 51.4103,
    hours: [
      { day: "شنبه تا چهارشنبه", time: "۱۰:۰۰ تا ۲۰:۰۰" },
      { day: "پنجشنبه", time: "۱۰:۰۰ تا ۱۴:۰۰" },
      { day: "جمعه", time: "تعطیل" },
    ],
  },
  socials: {
    items: [
      { key: "instagram", name: "اینستاگرام", handle: "@drshiasi", href: "https://instagram.com/drshiasi", enabled: true },
      { key: "telegram", name: "تلگرام", handle: "@drshiasi", href: "https://t.me/drshiasi", enabled: true },
      { key: "linkedin", name: "لینکدین", handle: "yasaman-shiasi", href: "https://linkedin.com/in/yasaman-shiasi", enabled: true },
      { key: "youtube", name: "یوتیوب", handle: "drshiasi", href: "https://youtube.com/@drshiasi", enabled: true },
    ],
  },
  about: {
    bio: [
      "بیش از پانزده سال است که در کنار انسان‌هایی هستم که با اضطراب، افسردگی، سوگ، تروما و چالش‌های ارتباطی دست‌وپنجه نرم می‌کنند. دکتری تخصصی روانشناسی بالینی را از دانشگاه علوم پزشکی ایران گرفته‌ام و سال‌ها در بیمارستان و مراکز مشاوره‌ی دانشگاهی کار کرده‌ام.",
      "در کارم از رویکردهای مبتنی بر شواهد مانند درمان شناختی‌رفتاری، طرحواره‌درمانی، ACT و زوج‌درمانی هیجان‌مدار استفاده می‌کنم؛ اما باور دارم مهم‌ترین عامل درمان، رابطه‌ای امن، صادق و همدلانه است.",
      "در کنار درمان، آموزش را هم دوست دارم. دوره‌های تخصصی‌ام را برای درمانگرانی طراحی کرده‌ام که می‌خواهند علم و انسانیت را با هم به اتاق درمان بیاورند.",
    ].join("\n\n"),
    licenseNumber: "۱۲۳۴۵",
    approaches: ["CBT", "طرحواره‌درمانی", "ACT", "EFT", "ذهن‌آگاهی", "درمان آگاه از تروما"],
    quote: "درمان، سفری است که دو نفر با هم آغاز می‌کنند؛ یکی با نقشه و دیگری با شجاعت قدم برداشتن.",
  },
  seo: {
    keywords: ["روانشناس بالینی", "مشاوره", "روان‌درمانی", "مشاوره آنلاین", "دوره روانشناسی", "دکتر یاسمن شیاسی"],
    titleTemplate: "%s | دکتر یاسمن شیاسی",
  },
  downloads: { linkTtlHours: 4, maxIpsPerLink: 3, deliveryMode: "proxy" },
  booking: {
    enabled: true,
    slots: ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
    closedWeekdays: [5],
    daysAhead: 7,
  },
};
