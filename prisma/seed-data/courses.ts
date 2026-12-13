export const courseCategories = [
  { slug: "psychotherapy", label: "روان‌درمانی" },
  { slug: "clinical", label: "روانشناسی بالینی" },
  { slug: "family", label: "زوج و خانواده" },
  { slug: "child", label: "کودک و نوجوان" },
  { slug: "self-growth", label: "خودشناسی و رشد فردی" },
] as const;

export type CourseCategory = (typeof courseCategories)[number]["slug"];

export type SyllabusSection = {
  title: string;
  lessons: { title: string; duration: string }[];
};

export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  category: CourseCategory;
  image: string;
  description: string;
  outcomes: string[];
  audience: string[];
  syllabus: SyllabusSection[];
  instructor: string;
  price: number;
  salePrice?: number;
  hours: number;
  lessonsCount: number;
  level: "مقدماتی" | "متوسط" | "پیشرفته";
  format: "ویدیویی" | "آنلاین زنده" | "حضوری";
  students: number;
  rating: number;
  popular?: boolean;
  publishedAt: string; // ISO date, used for sorting
};

const INSTRUCTOR = "دکتر یاسمن شیاسی";

export const courses: Course[] = [
  {
    slug: "cbt-fundamentals",
    title: "دوره جامع درمان شناختی‌رفتاری (CBT)",
    subtitle: "از مفهوم‌پردازی مورد تا تکنیک‌های پیشرفته در اتاق درمان",
    category: "psychotherapy",
    image: "/images/course-books.jpg",
    description:
      "این دوره، مسیر کاملی برای یادگیری درمان شناختی‌رفتاری است؛ از مبانی نظری و مدل شناختی بک تا مفهوم‌پردازی مورد، ساختار جلسات، بازسازی شناختی و طراحی آزمایش‌های رفتاری. هر مبحث با نمونه‌های واقعی اتاق درمان (با حفظ محرمانگی) و تمرین‌های گام‌به‌گام همراه است تا بتوانید بلافاصله آموخته‌ها را در کار بالینی به کار بگیرید.",
    outcomes: [
      "مفهوم‌پردازی مورد بر اساس مدل شناختی",
      "ساختاردهی جلسات درمانی از جلسه‌ی اول تا پایان درمان",
      "به‌کارگیری تکنیک‌های بازسازی شناختی و آزمایش رفتاری",
      "درمان CBT برای اضطراب و افسردگی",
    ],
    audience: ["دانشجویان و فارغ‌التحصیلان روانشناسی", "مشاوران و درمانگران تازه‌کار", "روانپزشکان و پزشکان علاقه‌مند"],
    syllabus: [
      {
        title: "مبانی و مدل شناختی",
        lessons: [
          { title: "تاریخچه و فلسفه‌ی CBT", duration: "۳۵ دقیقه" },
          { title: "مدل شناختی بک و سطوح شناخت", duration: "۴۸ دقیقه" },
          { title: "رابطه‌ی درمانی در CBT", duration: "۲۷ دقیقه" },
        ],
      },
      {
        title: "ارزیابی و مفهوم‌پردازی مورد",
        lessons: [
          { title: "مصاحبه‌ی ارزیابی اولیه", duration: "۵۲ دقیقه" },
          { title: "ترسیم نمودار مفهوم‌پردازی", duration: "۴۴ دقیقه" },
          { title: "تعیین اهداف درمان", duration: "۳۰ دقیقه" },
        ],
      },
      {
        title: "تکنیک‌های شناختی",
        lessons: [
          { title: "شناسایی افکار خودآیند", duration: "۴۰ دقیقه" },
          { title: "پرسش سقراطی", duration: "۵۵ دقیقه" },
          { title: "کار با باورهای میانجی و هسته‌ای", duration: "۶۰ دقیقه" },
        ],
      },
      {
        title: "تکنیک‌های رفتاری و پایان درمان",
        lessons: [
          { title: "فعال‌سازی رفتاری", duration: "۳۸ دقیقه" },
          { title: "آزمایش‌های رفتاری", duration: "۴۶ دقیقه" },
          { title: "پیشگیری از عود و اتمام درمان", duration: "۳۲ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 4_800_000,
    salePrice: 3_490_000,
    hours: 24,
    lessonsCount: 12,
    level: "مقدماتی",
    format: "ویدیویی",
    students: 1240,
    rating: 4.9,
    popular: true,
    publishedAt: "2026-03-10",
  },
  {
    slug: "schema-therapy",
    title: "طرحواره‌درمانی؛ از نظریه تا عمل",
    subtitle: "کار با طرحواره‌های ناسازگار اولیه و ذهنیت‌ها",
    category: "psychotherapy",
    image: "/images/course-library.jpg",
    description:
      "طرحواره‌درمانی یکی از اثربخش‌ترین رویکردها برای مشکلات مزمن و اختلالات شخصیت است. در این دوره با ۱۸ طرحواره‌ی ناسازگار، سبک‌های مقابله‌ای و مدل ذهنیت‌ها آشنا می‌شوید و تکنیک‌های تجربی مانند تصویرسازی ذهنی و گفت‌وگوی صندلی را به صورت عملی تمرین می‌کنید.",
    outcomes: [
      "شناخت ۱۸ طرحواره و حوزه‌های آن",
      "اجرای تکنیک تصویرسازی ذهنی و بازنویسی",
      "کار با ذهنیت‌ها و گفت‌وگوی صندلی",
      "بازوالدینی حدومرزدار",
    ],
    audience: ["درمانگران با تجربه‌ی مقدماتی CBT", "دانشجویان کارشناسی ارشد و دکتری"],
    syllabus: [
      {
        title: "مبانی طرحواره‌درمانی",
        lessons: [
          { title: "نیازهای هیجانی بنیادین", duration: "۴۰ دقیقه" },
          { title: "۱۸ طرحواره‌ی ناسازگار اولیه", duration: "۷۰ دقیقه" },
        ],
      },
      {
        title: "ارزیابی و آموزش",
        lessons: [
          { title: "پرسشنامه‌های طرحواره", duration: "۳۵ دقیقه" },
          { title: "مفهوم‌پردازی طرحواره‌محور", duration: "۵۰ دقیقه" },
        ],
      },
      {
        title: "تکنیک‌های تجربی و رفتاری",
        lessons: [
          { title: "تصویرسازی ذهنی", duration: "۶۵ دقیقه" },
          { title: "گفت‌وگوی صندلی", duration: "۵۵ دقیقه" },
          { title: "الگوشکنی رفتاری", duration: "۴۵ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 5_900_000,
    salePrice: 4_700_000,
    hours: 30,
    lessonsCount: 7,
    level: "پیشرفته",
    format: "آنلاین زنده",
    students: 860,
    rating: 4.9,
    popular: true,
    publishedAt: "2026-06-02",
  },
  {
    slug: "act-mindfulness",
    title: "درمان مبتنی بر پذیرش و تعهد (ACT)",
    subtitle: "انعطاف‌پذیری روانی با ذهن‌آگاهی و ارزش‌ها",
    category: "psychotherapy",
    image: "/images/mindfulness.jpg",
    description:
      "ACT به جای جنگیدن با افکار و احساسات دشوار، به ما می‌آموزد با آن‌ها متفاوت رابطه برقرار کنیم و در مسیر ارزش‌هایمان حرکت کنیم. در این دوره شش فرایند هگزافلکس را با تمرین‌های تجربی، استعاره‌ها و نمونه‌های بالینی یاد می‌گیرید.",
    outcomes: ["شناخت مدل هگزافلکس", "طراحی تمرین‌های ذهن‌آگاهی", "کار با ارزش‌ها و عمل متعهدانه"],
    audience: ["درمانگران و مشاوران", "علاقه‌مندان به ذهن‌آگاهی"],
    syllabus: [
      {
        title: "مبانی ACT",
        lessons: [
          { title: "نظریه‌ی چارچوب ارتباطی", duration: "۴۰ دقیقه" },
          { title: "مدل انعطاف‌پذیری روانی", duration: "۳۵ دقیقه" },
        ],
      },
      {
        title: "شش فرایند درمانی",
        lessons: [
          { title: "گسلش شناختی و پذیرش", duration: "۵۰ دقیقه" },
          { title: "حضور در لحظه و خود به‌عنوان زمینه", duration: "۴۵ دقیقه" },
          { title: "ارزش‌ها و عمل متعهدانه", duration: "۵۵ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 3_600_000,
    salePrice: 2_880_000,
    hours: 16,
    lessonsCount: 5,
    level: "متوسط",
    format: "ویدیویی",
    students: 940,
    rating: 4.8,
    popular: true,
    publishedAt: "2026-01-18",
  },
  {
    slug: "clinical-assessment",
    title: "ارزیابی و تشخیص بالینی بر اساس DSM-5-TR",
    subtitle: "مصاحبه‌ی تشخیصی، آزمون‌ها و گزارش‌نویسی",
    category: "clinical",
    image: "/images/course-writing.jpg",
    description:
      "تشخیص دقیق، سنگ‌بنای درمان مؤثر است. این دوره شما را با ساختار مصاحبه‌ی بالینی، معیارهای تشخیصی DSM-5-TR، تشخیص افتراقی و نوشتن گزارش روانشناختی حرفه‌ای آشنا می‌کند.",
    outcomes: ["اجرای مصاحبه‌ی بالینی ساختاریافته", "تشخیص افتراقی اختلالات شایع", "نوشتن گزارش روانشناختی"],
    audience: ["دانشجویان روانشناسی بالینی", "روانشناسان در آستانه‌ی اخذ پروانه"],
    syllabus: [
      {
        title: "مصاحبه‌ی بالینی",
        lessons: [
          { title: "اصول مصاحبه‌ی تشخیصی", duration: "۴۵ دقیقه" },
          { title: "معاینه‌ی وضعیت روانی (MSE)", duration: "۵۰ دقیقه" },
        ],
      },
      {
        title: "طبقه‌بندی و تشخیص",
        lessons: [
          { title: "اختلالات اضطرابی و افسردگی", duration: "۶۰ دقیقه" },
          { title: "اختلالات شخصیت", duration: "۵۵ دقیقه" },
          { title: "گزارش‌نویسی حرفه‌ای", duration: "۴۰ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 4_200_000,
    hours: 20,
    lessonsCount: 5,
    level: "متوسط",
    format: "ویدیویی",
    students: 610,
    rating: 4.7,
    publishedAt: "2025-11-05",
  },
  {
    slug: "anxiety-treatment",
    title: "درمان اختلالات اضطرابی و وسواس",
    subtitle: "پروتکل‌های مبتنی بر شواهد برای GAD، پانیک و OCD",
    category: "clinical",
    image: "/images/anxiety.jpg",
    description:
      "در این دوره پروتکل‌های درمانی معتبر برای اضطراب فراگیر، حملات پانیک، اضطراب اجتماعی و وسواس فکری‌عملی را یاد می‌گیرید؛ از جمله مواجهه و جلوگیری از پاسخ (ERP) و درمان فراتشخیصی.",
    outcomes: ["اجرای ERP برای وسواس", "درمان پانیک با مواجهه‌ی درونی", "پروتکل یکپارچه‌ی فراتشخیصی"],
    audience: ["درمانگران بالینی", "دانشجویان تحصیلات تکمیلی"],
    syllabus: [
      {
        title: "اضطراب و پانیک",
        lessons: [
          { title: "مدل‌های شناختی اضطراب", duration: "۴۰ دقیقه" },
          { title: "درمان اختلال پانیک", duration: "۵۵ دقیقه" },
        ],
      },
      {
        title: "وسواس فکری‌عملی",
        lessons: [
          { title: "ارزیابی Y-BOCS", duration: "۳۰ دقیقه" },
          { title: "مواجهه و جلوگیری از پاسخ", duration: "۷۰ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 3_900_000,
    salePrice: 3_120_000,
    hours: 18,
    lessonsCount: 4,
    level: "پیشرفته",
    format: "آنلاین زنده",
    students: 720,
    rating: 4.8,
    popular: true,
    publishedAt: "2026-08-21",
  },
  {
    slug: "couples-therapy",
    title: "زوج‌درمانی هیجان‌مدار (EFT)",
    subtitle: "بازسازی پیوند دلبستگی در روابط زوجی",
    category: "family",
    image: "/images/couple.jpg",
    description:
      "زوج‌درمانی هیجان‌مدار بر پایه‌ی نظریه‌ی دلبستگی، به زوج‌ها کمک می‌کند چرخه‌های منفی تعامل را شناسایی کنند و پیوند عاطفی امن بسازند. این دوره سه مرحله و نُه گام EFT را با تحلیل جلسات نمونه آموزش می‌دهد.",
    outcomes: ["شناسایی چرخه‌ی منفی تعامل", "اجرای مراحل و گام‌های EFT", "مداخله در بحران‌های رابطه"],
    audience: ["مشاوران خانواده", "روان‌درمانگران"],
    syllabus: [
      {
        title: "نظریه‌ی دلبستگی بزرگسالان",
        lessons: [
          { title: "دلبستگی در روابط عاشقانه", duration: "۴۵ دقیقه" },
          { title: "چرخه‌های تعامل منفی", duration: "۵۰ دقیقه" },
        ],
      },
      {
        title: "مراحل درمان",
        lessons: [
          { title: "کاهش تنش", duration: "۵۵ دقیقه" },
          { title: "بازسازی تعامل", duration: "۶۰ دقیقه" },
          { title: "تثبیت و یکپارچه‌سازی", duration: "۳۵ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 4_500_000,
    salePrice: 3_600_000,
    hours: 22,
    lessonsCount: 5,
    level: "متوسط",
    format: "ویدیویی",
    students: 530,
    rating: 4.9,
    publishedAt: "2026-04-14",
  },
  {
    slug: "positive-parenting",
    title: "فرزندپروری مثبت و ذهن‌آگاه",
    subtitle: "ارتباط عمیق‌تر و آرام‌تر با فرزندان",
    category: "child",
    image: "/images/course-child.jpg",
    description:
      "این دوره برای والدینی طراحی شده که می‌خواهند با آرامش بیشتری با چالش‌های رفتاری فرزندانشان روبه‌رو شوند. یاد می‌گیرید هیجان‌های خود و فرزندتان را تنظیم کنید، مرز بگذارید و رابطه‌ای امن و گرم بسازید.",
    outcomes: ["تنظیم هیجان در والد و کودک", "مرزگذاری بدون تنبیه", "تقویت عزت‌نفس کودک"],
    audience: ["والدین کودکان ۳ تا ۱۲ سال", "مربیان و معلمان"],
    syllabus: [
      {
        title: "شناخت کودک",
        lessons: [
          { title: "مراحل رشد هیجانی", duration: "۳۵ دقیقه" },
          { title: "مغز در حال رشد", duration: "۳۰ دقیقه" },
        ],
      },
      {
        title: "مهارت‌های فرزندپروری",
        lessons: [
          { title: "گوش دادن فعال", duration: "۲۵ دقیقه" },
          { title: "مرزگذاری مهربانانه", duration: "۴۰ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 1_900_000,
    salePrice: 1_490_000,
    hours: 8,
    lessonsCount: 4,
    level: "مقدماتی",
    format: "ویدیویی",
    students: 1580,
    rating: 4.8,
    publishedAt: "2026-02-09",
  },
  {
    slug: "child-play-therapy",
    title: "بازی‌درمانی کودک‌محور",
    subtitle: "زبان بازی برای درمان کودکان",
    category: "child",
    image: "/images/child.jpg",
    description:
      "بازی، زبان طبیعی کودکان است. در این دوره اصول بازی‌درمانی کودک‌محور، چیدمان اتاق بازی، پاسخ‌های درمانی و کار با والدین را به‌صورت عملی می‌آموزید.",
    outcomes: ["چیدمان اتاق بازی", "پاسخ‌های بازتابی", "مرزگذاری درمانی در بازی"],
    audience: ["درمانگران کودک", "دانشجویان روانشناسی کودک"],
    syllabus: [
      {
        title: "اصول بازی‌درمانی",
        lessons: [
          { title: "فلسفه‌ی کودک‌محور", duration: "۳۰ دقیقه" },
          { title: "اتاق بازی و اسباب‌بازی‌ها", duration: "۲۵ دقیقه" },
          { title: "مهارت‌های درمانگر", duration: "۵۰ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 3_200_000,
    hours: 14,
    lessonsCount: 3,
    level: "متوسط",
    format: "حضوری",
    students: 310,
    rating: 4.7,
    publishedAt: "2026-09-30",
  },
  {
    slug: "self-compassion",
    title: "کارگاه شفقت به خود",
    subtitle: "مهربانی با خود در روزهای سخت",
    category: "self-growth",
    image: "/images/woman-nature.jpg",
    description:
      "شفقت به خود، پادزهر خودانتقادی و فرسودگی است. در این کارگاه تجربی با سه مؤلفه‌ی شفقت به خود آشنا می‌شوید و تمرین‌هایی را یاد می‌گیرید که می‌توانید هر روز به کار ببرید.",
    outcomes: ["کاهش خودانتقادی", "تمرین‌های روزانه‌ی شفقت", "مدیریت احساس شرم"],
    audience: ["عموم علاقه‌مندان", "درمانگران برای مراقبت از خود"],
    syllabus: [
      {
        title: "شفقت به خود",
        lessons: [
          { title: "سه مؤلفه‌ی شفقت", duration: "۳۰ دقیقه" },
          { title: "منتقد درونی", duration: "۳۵ دقیقه" },
          { title: "تمرین‌های روزانه", duration: "۴۰ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 1_200_000,
    salePrice: 890_000,
    hours: 6,
    lessonsCount: 3,
    level: "مقدماتی",
    format: "ویدیویی",
    students: 2100,
    rating: 4.9,
    popular: true,
    publishedAt: "2026-07-12",
  },
  {
    slug: "stress-management",
    title: "مدیریت استرس و پیشگیری از فرسودگی",
    subtitle: "مهارت‌های علمی برای زندگی آرام‌تر",
    category: "self-growth",
    image: "/images/yoga-beach.jpg",
    description:
      "استرس مزمن بر جسم، ذهن و روابط ما اثر می‌گذارد. این دوره با تکیه بر یافته‌های علمی، ابزارهای عملی برای شناخت منابع استرس، تنظیم سیستم عصبی و ایجاد سبک زندگی متعادل ارائه می‌دهد.",
    outcomes: ["شناخت پاسخ استرس", "تکنیک‌های تنفس و آرام‌سازی", "برنامه‌ی شخصی پیشگیری از فرسودگی"],
    audience: ["کارکنان و مدیران", "دانشجویان", "همه‌ی علاقه‌مندان"],
    syllabus: [
      {
        title: "شناخت استرس",
        lessons: [
          { title: "فیزیولوژی استرس", duration: "۲۵ دقیقه" },
          { title: "نشانه‌های فرسودگی", duration: "۲۰ دقیقه" },
        ],
      },
      {
        title: "ابزارهای عملی",
        lessons: [
          { title: "تنفس دیافراگمی و آرام‌سازی", duration: "۳۰ دقیقه" },
          { title: "مدیریت زمان و انرژی", duration: "۳۵ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 1_500_000,
    hours: 7,
    lessonsCount: 4,
    level: "مقدماتی",
    format: "ویدیویی",
    students: 1730,
    rating: 4.6,
    publishedAt: "2025-12-20",
  },
  {
    slug: "family-systems",
    title: "خانواده‌درمانی سیستمی",
    subtitle: "نگاه سیستمی به مشکلات خانواده",
    category: "family",
    image: "/images/friends.jpg",
    description:
      "در خانواده‌درمانی سیستمی، مشکل در تعاملات دیده می‌شود نه در یک فرد. این دوره مکاتب ساختاری، راهبردی و بوئن را با ابزارهایی مانند ژنوگرام و نقشه‌ی خانواده آموزش می‌دهد.",
    outcomes: ["ترسیم و تحلیل ژنوگرام", "مداخلات ساختاری", "کار با مثلث‌سازی"],
    audience: ["مشاوران خانواده", "دانشجویان مشاوره"],
    syllabus: [
      {
        title: "مکاتب خانواده‌درمانی",
        lessons: [
          { title: "خانواده‌درمانی ساختاری", duration: "۵۰ دقیقه" },
          { title: "نظریه‌ی بوئن و ژنوگرام", duration: "۵۵ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 3_400_000,
    salePrice: 2_900_000,
    hours: 15,
    lessonsCount: 2,
    level: "متوسط",
    format: "آنلاین زنده",
    students: 420,
    rating: 4.7,
    publishedAt: "2026-10-08",
  },
  {
    slug: "trauma-informed",
    title: "درمان آگاه از تروما",
    subtitle: "ایمنی، تنظیم و پردازش تجربه‌های آسیب‌زا",
    category: "clinical",
    image: "/images/forest.jpg",
    description:
      "این دوره اصول درمان آگاه از تروما، نظریه‌ی پلی‌واگال، تکنیک‌های تثبیت و زمین‌گیری و مراحل پردازش تروما را با تمرکز بر ایمنی مراجع و درمانگر آموزش می‌دهد.",
    outcomes: ["اصول مراقبت آگاه از تروما", "تکنیک‌های تثبیت و زمین‌گیری", "پیشگیری از آسیب ثانویه در درمانگر"],
    audience: ["روان‌درمانگران", "مددکاران اجتماعی"],
    syllabus: [
      {
        title: "شناخت تروما",
        lessons: [
          { title: "تروما و مغز", duration: "۴۵ دقیقه" },
          { title: "نظریه‌ی پلی‌واگال", duration: "۴۰ دقیقه" },
        ],
      },
      {
        title: "مداخلات",
        lessons: [
          { title: "تثبیت و زمین‌گیری", duration: "۵۰ دقیقه" },
          { title: "پردازش خاطرات", duration: "۶۰ دقیقه" },
        ],
      },
    ],
    instructor: INSTRUCTOR,
    price: 5_200_000,
    salePrice: 4_350_000,
    hours: 26,
    lessonsCount: 4,
    level: "پیشرفته",
    format: "آنلاین زنده",
    students: 380,
    rating: 4.9,
    publishedAt: "2026-11-02",
  },
];

export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export function getCategoryLabel(slug: CourseCategory) {
  return courseCategories.find((c) => c.slug === slug)?.label ?? "";
}
