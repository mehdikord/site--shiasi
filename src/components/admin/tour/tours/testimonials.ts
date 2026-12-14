import type { TourStep } from "../engine";
import { outro } from "./shared";

export const testimonialsTour: TourStep[] = [
  {
    element: '[data-tour="testimonials-header"]',
    popover: {
      title: "نظرات مراجعان",
      description: `<p>اینجا تجربه‌ی مراجعان و دانشجویان را مدیریت می‌کنید؛ همان نظرهایی که در صفحه‌ی اصلی سایت نمایش داده می‌شوند.</p>
        <p>هر نظر با عکس، امتیاز و وضعیت نمایش خودش ثبت می‌شود؛ در دو گام بعد، فرم افزودن نظر را باز می‌کنیم تا فیلدها را ببینید.</p>
        <div class="tour-note">نکته‌ی مهم: نظر هر مراجع را فقط با رضایت خودش منتشر کنید؛ در سایت هم نام کوچک یا حروف اول او نمایش داده می‌شود.</div>`,
    },
  },
  {
    element: '[data-tour="testimonial-create"]',
    reveal: '[data-tour="testimonial-create"]',
    popover: {
      title: "اضافه کردن نظر",
      description: `<p>با کلیک روی این دکمه، فرم نظر روی صفحه باز می‌شود و لازم نیست صفحه عوض شود.</p>
        <p>اگر فهرست خالی باشد، همین دکمه داخل پیام خالی هم تکرار شده است.</p>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-name"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "نام",
      description: `<p>نام منتشرشدنی مراجع است؛ همان چیزی که در سایت کنار نظر دیده می‌شود.</p>
        <p>اجباری است و حداکثر ۱۰۰ کاراکتر دارد. برای حفظ حریم خصوصی می‌توانید از نام کوچک یا حروف اول استفاده کنید.</p>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-role"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "عنوان / توضیح",
      description: `<p>زیر نام می‌آید و ارتباط مراجع با شما را روشن می‌کند؛ مثل «مراجع زوج‌درمانی» یا «شرکت‌کننده‌ی دوره‌ی CBT».</p>
        <p>اختیاری است، حداکثر ۱۵۰ کاراکتر دارد و در سایت زیر نام نمایش داده می‌شود.</p>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-avatar"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "تصویر (اختیاری)",
      description: `<p>عکس مراجع است و اگر انتخاب نشود، در سایت به‌جای آن حرف اول نامش در یک دایره می‌آید.</p>
        <p>با کلیک روی این کادر، پنجره‌ی «انتخاب از رسانه» باز می‌شود تا از کتابخانه‌ی رسانه یک عکس بردارید.</p>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-content"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "متن نظر",
      description: `<p>بدنه‌ی اصلی تجربه‌ی مراجع است و در سایت همان متن کامل نمایش داده می‌شود.</p>
        <p>اجباری است و حداکثر ۳۰۰۰ کاراکتر دارد؛ شمارنده بالای فیلد طول متن را زنده نشان می‌دهد.</p>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-rating"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "امتیاز",
      description: `<p>امتیاز از ۱ تا ۵ ستاره است؛ ستاره‌ی پر یعنی امتیاز بالاتر.</p>
        <p>پیش‌فرض فرم ۵ ستاره است؛ پس اگر نخواستید عوضش کنید حتماً خودتان روی ستاره‌ها بزنید.</p>
        <div class="tour-note">اشتباه رایج: رها کردن امتیاز روی ۵ برای همه؛ امتیاز باید نظر واقعی مراجع را نشان دهد، نه عدد پیش‌فرض فرم.</div>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-sort"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "ترتیب نمایش",
      description: `<p>عدد کوچک‌تر یعنی نمایش زودتر؛ در سایت و در ترتیب همین جدولِ مدیریت هم نظرها با همین عدد می‌آیند.</p>
        <div class="tour-note">اشتباه رایج: رها کردن همه روی صفر؛ آن‌وقت ترتیب نمایش قابل پیش‌بینی نیست.</div>`,
    },
  },
  {
    element: '[data-tour="testimonial-field-visible"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      title: "نمایش در سایت",
      description: `<p>اگر روشن باشد، نظر در سایت دیده می‌شود؛ اگر خاموش باشد، فقط اینجا می‌ماند و در سایت نمایش داده نمی‌شود.</p>
        <p>برای پنهان کردن موقت یک نظر، بدون حذف، از همین گزینه استفاده کنید.</p>`,
    },
  },
  {
    element: '[data-tour="modal-footer"]',
    reveal: '[data-tour="testimonial-create"]',
    inModal: true,
    popover: {
      side: "top",
      title: "ثبت و انصراف",
      description: `<p>دکمه‌ی اصلی فرم، نظر را ذخیره می‌کند؛ دکمه‌ی لغو، فرم را بدون ذخیره می‌بندد.</p>
        <p>در این راهنما فقط همین‌جا را نشان می‌دهیم و چیزی ثبت نمی‌شود؛ با «بعدی» فرم بسته می‌شود و به جدول برمی‌گردیم.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-search"]',
    popover: {
      title: "جست‌وجو",
      description: `<p>با تایپ نام، عنوان یا بخشی از متن نظر، فقط نظرهای منطبق می‌مانند؛ جست‌وجو بعد از کمی مکث خودکار انجام می‌شود و لازم نیست Enter بزنید.</p>
        <p>اگر نتیجه‌ای نباشد، پیام «نظری پیدا نشد» می‌آید؛ کافی است عبارت را عوض کنید.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-table"]',
    popover: {
      title: "جدول نظرات",
      description: `<p>هر ردیف یک نظر است. ستون مراجع، متن نظر، امتیاز، ترتیب، نمایش و عملیات را نشان می‌دهد.</p>
        <p>روی نام هر مراجع بزنید تا همان فرم با اطلاعاتش باز شود و ویرایش را انجام دهید.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-row-name"]',
    popover: {
      title: "مراجع",
      description: `<p>عکس (یا حرف اول نام) و نام مراجع است و زیرش عنوان/توضیح او می‌آید.</p>
        <p>روی نام بزنید تا فرم ویرایش همین نظر باز شود؛ همان فرمِ افزودن است با اطلاعات پرشده.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-row-content"]',
    popover: {
      title: "متن نظر",
      description: `<p>بخشی از متن نظر است؛ متن کامل در فرم ویرایش و در سایت دیده می‌شود.</p>
        <p>این ستون برای مرور سریع است، نه برای ویرایش مستقیم.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-row-rating"]',
    popover: {
      title: "امتیاز",
      description: `<p>ستاره‌های پر یعنی امتیاز بالاتر، از ۱ تا ۵؛ در سایت هم همین ستاره‌ها کنار نظر دیده می‌شوند.</p>
        <p>برای تغییر امتیاز، فرم ویرایش همین نظر را باز کنید و روی ستاره‌ها بزنید.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-row-sort"]',
    popover: {
      title: "ترتیب",
      description: `<p>این عدد ترتیب نمایش نظر را در سایت مشخص می‌کند؛ عدد کوچک‌تر زودتر می‌آید.</p>
        <p>همان عددی است که در فرم ویرایش هم می‌بینید و می‌توانید آنجا عوض کنید.</p>`,
    },
  },
  {
    element: '[data-tour="testimonials-row-visible"]',
    popover: {
      title: "نمایش در سایت",
      description: `<p>این سوئیچ یک‌راست روی جدول، وضعیت نمایش نظر را تغییر می‌دهد: روشن یعنی در سایت دیده می‌شود، خاموش یعنی پنهان است.</p>
        <p>تغییرش فوری ذخیره می‌شود و لازم نیست فرم را باز کنید؛ در این راهنما به آن دست نمی‌زنیم، فقط جای آن را نشان می‌دهیم.</p>
        <div class="tour-note">حواستان باشد: کلیک اشتباه روی همین سوئیچ، نظر را همان لحظه از سایت پنهان یا منتشر می‌کند.</div>`,
    },
  },
  {
    element: '[data-tour="testimonials-row-actions"]',
    popover: {
      title: "عملیات ردیف",
      description: `<ul>
          <li><b>ویرایش (مداد)</b> — باز کردن فرم همین نظر.</li>
          <li><b>حذف (سطل)</b> — حذف دائمی نظر؛ قبل از آن مطمئن شوید دیگر به این نظر نیاز ندارید.</li>
        </ul>
        <div class="tour-note">حذف برگشت‌پذیر نیست. برای پنهان کردن موقت، از سوئیچ «نمایش در سایت» در همین ردیف استفاده کنید.</div>`,
    },
  },
  outro,
];
