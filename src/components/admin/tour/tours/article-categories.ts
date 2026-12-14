import type { TourStep } from "../engine";
import { outro } from "./shared";

export const articleCategoriesTour: TourStep[] = [
  {
    element: '[data-tour="article-categories-header"]',
    popover: {
      title: "دسته‌بندی مقالات",
      description: `<p>اینجا موضوعات اصلی بلاگ را مدیریت می‌کنید؛ هر مقاله هنگام نوشتن در یک دسته‌بندی قرار می‌گیرد و کاربر با همان دسته‌بندی‌ها در وبلاگ فیلتر می‌کند.</p>
        <p>دکمه‌ی <b>افزودن دسته‌بندی</b> در بالای جدول فرم ساخت را باز می‌کند؛ در دو گام بعد آن را باز می‌کنیم تا فیلدها را ببینید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-create"]',
    reveal: '[data-tour="taxonomy-create"]',
    popover: {
      title: "اضافه کردن دسته‌بندی",
      description: `<p>با کلیک روی این دکمه، فرمی کوچک روی صفحه باز می‌شود و لازم نیست صفحه عوض شود.</p>
        <p>اگر فهرست خالی باشد، همین دکمه داخل پیام خالی هم تکرار شده است.</p>
        <div class="tour-note">اشتباه رایج: ساختن دسته‌بندی با نام تکراری؛ نام بهتر است کوتاه و روشن باشد، مثل «روان‌شناسی کودک».</div>`,
    },
  },
  {
    element: '[data-tour="taxonomy-field-name"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "نام",
      description: `<p>نام نمایشی دسته‌بندی است؛ همان چیزی که روی مقاله و فیلتر وبلاگ دیده می‌شود.</p>
        <p>این فیلد اجباری است و حداکثر ۱۵۰ کاراکتر دارد.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-field-slug"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "نامک (Slug)",
      description: `<p>نامک شناسه‌ی انگلیسی دسته‌بندی در آدرس سایت است (مثل <span dir="ltr">child-psychology</span>) و تا وقتی آن را دستی تغییر ندهید، خودکار از نام ساخته می‌شود.</p>
        <p>بعد از انتشار، تغییر نامک را جدی بگیرید؛ لینک‌های قدیمی به همان نامک قبلی وابسته‌اند.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-field-desc"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "توضیحات",
      description: `<p>متنی کوتاه درباره‌ی این دسته‌بندی است که حداکثر ۲۰۰۰ کاراکتر می‌تواند داشته باشد.</p>
        <p>اختیاری است؛ اگر برای کاربر توضیح خاصی لازم نیست، خالی بگذارید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-field-sort"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "ترتیب نمایش",
      description: `<p>عدد کوچک‌تر یعنی نمایش زودتر؛ در فیلتر وبلاگ و در فهرست انتخاب دسته‌بندی هنگام نوشتن مقاله، دسته‌بندی‌ها با همین ترتیب می‌آیند.</p>
        <div class="tour-note">اشتباه رایج: رها کردن همه روی صفر؛ آن‌وقت ترتیب نمایش قابل پیش‌بینی نیست.</div>`,
    },
  },
  {
    element: '[data-tour="taxonomy-seo"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "سئو (اختیاری)",
      description: `<p><b>عنوان سئو</b> حداکثر ۷۰ کاراکتر ایده‌آل و <b>توضیحات متا</b> حداکثر ۱۶۰ کاراکتر ایده‌آل دارد؛ شمارنده کنار هر فیلد طول را نشان می‌دهد و اگر بیشتر شود زرد می‌شود.</p>
        <p>خالی بمانند، از نام و توضیحات دسته‌بندی استفاده می‌شود.</p>`,
    },
  },
  {
    element: '[data-tour="modal-footer"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      side: "top",
      title: "ثبت و انصراف",
      description: `<p>دکمه‌ی اصلی فرم، دسته‌بندی را ذخیره می‌کند؛ دکمه‌ی لغو، فرم را بدون ذخیره می‌بندد.</p>
        <p>در این راهنما فقط همین‌جا را نشان می‌دهیم و چیزی ثبت نمی‌شود؛ با «بعدی» فرم بسته می‌شود و به جدول برمی‌گردیم.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-search"]',
    popover: {
      title: "جست‌وجو",
      description: `<p>با تایپ نام یا نامک، فقط دسته‌بندی‌های منطبق می‌مانند؛ جست‌وجو بعد از کمی مکث خودکار انجام می‌شود و لازم نیست Enter بزنید.</p>
        <p>اگر نتیجه‌ای نباشد، پیام «موردی پیدا نشد» می‌آید؛ کافی است عبارت را عوض کنید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-table"]',
    popover: {
      title: "جدول دسته‌بندی‌ها",
      description: `<p>هر ردیف یک دسته‌بندی است. ستون نام، نامک، تعداد مقاله، ترتیب و عملیات را نشان می‌دهد.</p>
        <p>روی نام هر دسته‌بندی بزنید تا همان فرم با اطلاعاتش باز شود و ویرایش را انجام دهید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-count"]',
    popover: {
      title: "تعداد مقاله‌ها",
      description: `<p>این عدد یعنی چند مقاله به این دسته‌بندی وصل‌اند.</p>
        <p>اگر عدد صفر نیست، حذف دسته‌بندی روی مقاله‌ها اثر می‌گذارد؛ پیام حذف همین را هشدار می‌دهد و پیشنهاد می‌کند اول آن‌ها را به دسته‌بندی دیگری منتقل کنید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-actions"]',
    popover: {
      title: "عملیات ردیف",
      description: `<ul>
          <li><b>ویرایش (مداد)</b> — باز کردن فرم همین دسته‌بندی.</li>
          <li><b>حذف (سطل)</b> — حذف دائمی؛ اگر مقاله‌ای به آن وصل باشد، هشدار می‌دهد و بهتر است اول آن‌ها را جابه‌جا کنید.</li>
        </ul>
        <div class="tour-note">حذف برگشت‌پذیر نیست. برای دسته‌بندی‌های خالی می‌توانید آزادانه حذف کنید.</div>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-slug"]',
    popover: {
      title: "نامک و لینک عمومی",
      description: `<p>نامک لاتین است و به‌صورت چپ‌چین نمایش داده می‌شود. کنارش لینک کوچکی هست که صفحه‌ی فیلترشده‌ی همان دسته‌بندی در وبلاگ را باز می‌کند:</p>
        <p dir="ltr" style="text-align:left">/blog?category=…</p>
        <p>این همان آدرسی است که کاربر در وبلاگ با انتخاب دسته‌بندی می‌بیند.</p>`,
    },
  },
  outro,
];
