export const site = {
  name: "دکتر یاسمن شیاسی",
  latinName: "Dr. Yasaman Shiasi",
  brand: "drshiasi",
  title: "روانشناس بالینی و روان‌درمانگر",
  slogan: "آرامش، از شناخت آغاز می‌شود",
  description:
    "مرکز روانشناسی بالینی، مشاوره و روان‌درمانی دکتر یاسمن شیاسی؛ جلسات حضوری و آنلاین، دوره‌های تخصصی روانشناسی و همراهی حرفه‌ای در مسیر سلامت روان.",
  phone: "۰۲۱-۲۲۰۰ ۴۵ ۶۷",
  phoneHref: "tel:+982122004567",
  mobile: "۰۹۱۲ ۳۴۵ ۶۷۸۹",
  mobileHref: "tel:+989123456789",
  whatsappHref: "https://wa.me/989123456789",
  email: "info@drshiasi.ir",
  address: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه نیلوفر، پلاک ۱۲، طبقه سوم",
  hours: [
    { day: "شنبه تا چهارشنبه", time: "۱۰:۰۰ تا ۲۰:۰۰" },
    { day: "پنجشنبه", time: "۱۰:۰۰ تا ۱۴:۰۰" },
    { day: "جمعه", time: "تعطیل" },
  ],
  map: {
    lat: 35.7559,
    lng: 51.4103,
  },
  socials: [
    { name: "اینستاگرام", handle: "@drshiasi", href: "https://instagram.com/drshiasi", key: "instagram" },
    { name: "تلگرام", handle: "@drshiasi", href: "https://t.me/drshiasi", key: "telegram" },
    { name: "لینکدین", handle: "yasaman-shiasi", href: "https://linkedin.com/in/yasaman-shiasi", key: "linkedin" },
    { name: "یوتیوب", handle: "drshiasi", href: "https://youtube.com/@drshiasi", key: "youtube" },
  ],
} as const;

export const navLinks = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/courses", label: "دوره‌ها" },
  { href: "/blog", label: "مقالات" },
  { href: "/about", label: "درباره دکتر" },
  { href: "/contact", label: "تماس" },
] as const;
