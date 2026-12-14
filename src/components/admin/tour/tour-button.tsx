"use client";

import { Compass } from "lucide-react";
import { startTour, type TourStep } from "./engine";
import { dashboardTour } from "./tours/dashboard";
import { coursesTour } from "./tours/courses";
import { articlesTour } from "./tours/articles";
import { servicesTour } from "./tours/services";
import { courseCategoriesTour } from "./tours/course-categories";
import { articleCategoriesTour } from "./tours/article-categories";
import { tagsTour } from "./tours/tags";
import { testimonialsTour } from "./tours/testimonials";
import { adminsTour } from "./tours/admins";
import { bookingsTour } from "./tours/bookings";
import { consultationsTour } from "./tours/consultations";
import { resumeTour } from "./tours/resume";
import { mediaTour } from "./tours/media";
import { settingsTour } from "./tours/settings";
import "driver.js/dist/driver.css";

const TOURS = {
  dashboard: dashboardTour,
  courses: coursesTour,
  articles: articlesTour,
  services: servicesTour,
  "course-categories": courseCategoriesTour,
  "article-categories": articleCategoriesTour,
  tags: tagsTour,
  testimonials: testimonialsTour,
  admins: adminsTour,
  bookings: bookingsTour,
  consultations: consultationsTour,
  resume: resumeTour,
  media: mediaTour,
  settings: settingsTour,
} satisfies Record<string, TourStep[]>;

type TourId = keyof typeof TOURS;

/**
 * Shared "مشاهده‌ی راهنما" button — placed in every page header next to the
 * title/actions. The tour only starts on click (never automatically), and
 * Driver.js is loaded lazily at that moment.
 */
export function TourButton({ tour }: { tour: TourId }) {
  return (
    <button
      type="button"
      data-tour="tour-button"
      onClick={() => void startTour(TOURS[tour])}
      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-3.5 text-[13px] font-semibold text-white transition-all duration-150 hover:brightness-[1.08] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-sage-800"
      style={{
        background: "linear-gradient(135deg, #5B8DF6, #2F62E6)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.28), 0 8px 20px -10px rgba(47,98,230,.85)",
      }}
    >
      <Compass className="size-4" strokeWidth={2} />
      مشاهده‌ی راهنما
    </button>
  );
}
