import type { TourStep } from "../engine";
import { outro } from "./shared";

export const courseCategoriesTour: TourStep[] = [
  {
    element: '[data-tour="course-categories-header"]',
    popover: {
      title: "دسته‌بندی دوره‌ها",
      description: `<p>اینجا موضوعات کلی دوره‌ها را مدیریت می‌کنید؛ مثلاً «روان‌شناسی بالینی». هر دوره هنگام ساخت در یک دسته‌بندی قرار می‌گیرد و کاربر در صفحه‌ی آموزش با همان دسته‌بندی‌ها فیلتر می‌کند.</p>
        <p>دکمه‌ی <b>افزودن دسته‌بندی</b> در بالای bảng فرم ساخت را باز می‌کند؛ در دو گام بعد آن را باز می‌کنیم تا فیلدها را ببینید.</p>`,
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
      description: `<p>نام نمایشی دسته‌بندی است؛ همان چیزی که در فیلتر صفحه‌ی آموزش و روی کارت دوره دیده می‌شود.</p>
        <p>این فیلد اجباری است و حداکثر ۱۵۰ کاراکتر دارد.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-field-slug"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "نامک (Slug)",
      description: `<p>نامک شناسه‌ی انگلیسی دسته‌بندی در آدرس سایت است (مثل <span dir="ltr">clinical-psychology</span>) و تا وقتی آن را دستی تغییر ندهید، خودکار از نام ساخته می‌شود.</p>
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
      description: `<p>عدد کوچک‌تر یعنی نمایش زودتر؛ در سایت و در فهرست انتخاب دسته‌بندی هنگام ساخت دوره، دسته‌بندی‌ها با همین ترتیب می‌آیند.</p>
        <div class="tour-note">اشتباه رایج: رها کردن همه روی صفر؛ آن‌وقت ترتیب نمایش قابل پیش‌بینی نیست.</div>`,
    },
  },
  {
    element: '[data-tour="taxonomy-field-active"]',
    reveal: '[data-tour="taxonomy-create"]',
    inModal: true,
    popover: {
      title: "فعال",
      description: `<p>اگر روشن باشد، دسته‌بندی در سایت و فیلتر آموزش دیده می‌شود؛ اگر خاموش باشد، مخفی می‌ماند ولی حذف نمی‌شود.</p>
        <p>برای «پنهان کردن موقت» به‌جای حذف از همین گزینه استفاده کنید.</p>`,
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
      description: `<p>هر ردیف یک دسته‌بندی است. ستون نام، نامک، تعداد دوره، ترتیب، وضعیت، آخرین تغییر و عملیات را نشان می‌دهد.</p>
        <p>روی نام هر دسته‌بندی بزنید تا همان فرم با اطلاعاتش باز شود و ویرایش را انجام دهید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-count"]',
    popover: {
      title: "تعداد دوره‌ها",
      description: `<p>این عدد یعنی چند دوره به این دسته‌بندی وصل‌اند.</p>
        <p>اگر عدد صفر نیست، حذف دسته‌بندی روی دوره‌ها اثر می‌گذارد؛ پیام حذف همین را هشدار می‌دهد و پیشنهاد می‌کند به‌جایش آن را غیرفعال کنید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-status"]',
    popover: {
      title: "وضعیت",
      description: `<p><b>فعال</b> (سبز) یعنی در سایت و فیلتر آموزش دیده می‌شود؛ <b>غیرفعال</b> (خاکستری) یعنی پنهان است ولی پاک نشده.</p>
        <p>از فرم ویرایش می‌توانید این وضعیت را عوض کنید.</p>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-actions"]',
    popover: {
      title: "عملیات ردیف",
      description: `<ul>
          <li><b>ویرایش (مداد)</b> — باز کردن فرم همین دسته‌بندی.</li>
          <li><b>حذف (سطل)</b> — حذف دائمی؛ اگر دوره‌ای به آن وصل باشد، هشدار می‌دهد و بهتر است اول آن‌ها را جابه‌جا کنید.</li>
        </ul>
        <div class="tour-note">حذف برگشت‌پذیر نیست. برای پنهان کردن موقت، از «غیرفعال» استفاده کنید.</div>`,
    },
  },
  {
    element: '[data-tour="taxonomy-row-slug"]',
    popover: {
      title: "نامک و لینک عمومی",
      description: `<p>نامک لاتین است و به‌صورت چپ‌چین نمایش داده می‌شود. کنارش لینک کوچکی هست که صفحه‌ی فیلترشده‌ی همان دسته‌بندی در سایت را باز می‌کند:</p>
        <p dir="ltr" style="text-align:left">/courses?category=…</p>
        <p>این همان آدرسی است که کاربر در صفحه‌ی آموزش با انتخاب دسته‌بندی می‌بیند.</p>`,
    },
  },
  outro,
];
