import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Clock, Layers, PlayCircle, Users } from "lucide-react";
import { discountPercent, formatPrice, toFa } from "@/lib/format";
import type { CourseSummary } from "@/lib/public-types";
import { cn } from "@/lib/utils";

export function CourseCard({ course, className }: { course: CourseSummary; className?: string }) {
  const off = discountPercent(course.price, course.salePrice);
  return (
    <Link
      href={`/courses/${course.slug}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white p-2.5 ring-1 ring-sage-100 transition-all duration-500 ease-calm hover:-translate-y-1.5 hover:shadow-[0_24px_60px_-28px_rgba(30,70,64,0.35)]",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem]">
        <Image
          src={course.image}
          alt={course.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1.2s] ease-calm group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sage-950/45 via-transparent to-transparent" />
        <span className="absolute top-3 start-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-sage-800 backdrop-blur">
          {course.categoryLabel}
        </span>
        {off > 0 && (
          <span className="absolute top-3 end-3 rounded-full bg-lavender-500 px-2.5 py-1 text-xs font-bold text-white">
            {toFa(off)}٪ تخفیف
          </span>
        )}
        <span className="absolute bottom-3 start-3 flex items-center gap-1.5 rounded-full bg-sage-950/40 px-2.5 py-1 text-xs text-white backdrop-blur">
          <PlayCircle className="size-3.5" />
          {course.format}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-2.5 pt-4 pb-2">
        <h3 className="line-clamp-2 text-lg leading-8 font-bold text-sage-950">{course.title}</h3>
        <p className="line-clamp-1 text-sm text-sage-900/60">{course.subtitle}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-sage-900/60">
          {course.hours > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="size-3.5 text-sage-500" />
              {toFa(course.hours)} ساعت
            </span>
          )}
          {course.lessonsCount > 0 && (
            <span className="flex items-center gap-1">
              <Layers className="size-3.5 text-sage-500" />
              {toFa(course.lessonsCount)} جلسه
            </span>
          )}
          {course.students > 0 && (
            <span className="flex items-center gap-1">
              <Users className="size-3.5 text-sage-500" />
              {toFa(course.students.toLocaleString("en-US"))} دانشجو
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-dashed border-sage-100 pt-4">
          <div className="flex flex-col">
            {course.salePrice ? (
              <>
                <span className="text-xs text-sage-900/40 line-through">{formatPrice(course.price)}</span>
                <span className="text-base font-extrabold text-sage-800">{formatPrice(course.salePrice)}</span>
              </>
            ) : (
              <span className="text-base font-extrabold text-sage-800">{course.price > 0 ? formatPrice(course.price) : "رایگان"}</span>
            )}
          </div>
          <span className="grid size-11 place-items-center rounded-full bg-sage-100 text-sage-700 transition-all duration-500 ease-calm group-hover:bg-sage-700 group-hover:text-white">
            <ArrowUpLeft className="size-5 transition-transform duration-500 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
