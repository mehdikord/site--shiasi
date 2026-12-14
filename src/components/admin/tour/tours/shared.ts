import type { TourStep } from "../engine";

/** Shared closing step appended to every tour; refocuses the tour button. */
export const outro: TourStep = {
  element: '[data-tour="tour-button"]',
  popover: {
    title: "پایان راهنما",
    description:
      "این راهنما تمام شد. هر وقت خواستید دوباره همین مسیر را ببینید، از دکمه‌ی <b>مشاهده‌ی راهنما</b> در بالای صفحه استفاده کنید.<br><br>اگر هنگام کار به مشکل خوردید، ابتدا همین راهنما را یک‌بار در صفحه‌ی مربوط اجرا کنید؛ بیشتر گزینه‌ها و هشدارهای مهم آنجا توضیح داده شده‌اند.",
  },
};
