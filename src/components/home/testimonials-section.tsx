import Image from "next/image";
import { Quote, Star } from "lucide-react";
import CardSwap, { Card } from "@/components/reactbits/CardSwap";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { toFa } from "@/lib/format";
import type { TestimonialItem } from "@/lib/public-types";
import { getTestimonials } from "@/lib/server/queries/site";
import { cn } from "@/lib/utils";

function Avatar({ t, className }: { t: TestimonialItem; className?: string }) {
  if (t.avatar) return <Image src={t.avatar} alt="" width={48} height={48} className={cn("size-12 rounded-full object-cover", className)} />;
  const initial = t.name.trim().charAt(0);
  return (
    <span aria-hidden="true" className={cn("grid size-12 shrink-0 place-items-center rounded-full bg-sage-100 text-base font-bold text-sage-700", className)}>
      {initial}
    </span>
  );
}

function TestimonialBody({ t }: { t: TestimonialItem }) {
  return (
    <div dir="rtl" className="flex h-full flex-col justify-between gap-6 p-7 text-right">
      <div className="flex items-start justify-between">
        <Quote className="size-9 -scale-x-100 text-sage-300" />
        <div className="flex gap-0.5">
          {Array.from({ length: t.rating }).map((_, i) => (
            <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>
      <p className="text-base leading-8 font-medium text-sage-950">{t.text}</p>
      <div className="flex items-center gap-3">
        <Avatar t={t} className="ring-2 ring-sage-100" />
        <div>
          <p className="text-sm font-bold text-sage-950">{t.name}</p>
          <p className="text-xs text-sage-900/55">{t.role}</p>
        </div>
      </div>
    </div>
  );
}

export async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) return null;
  const avg = testimonials.reduce((n, t) => n + t.rating, 0) / testimonials.length;
  return (
    <section id="testimonials" className="relative overflow-hidden py-24 md:py-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="نظرات مراجعان"
            title={
              <>
                آرامشی که <span className="text-sage-600">تجربه</span> کرده‌اند
              </>
            }
            description="روایت‌هایی از مراجعان و دانشجویانی که این مسیر را با ما پیموده‌اند. (نام‌ها برای حفظ محرمانگی کوتاه شده‌اند.)"
          />
          <Reveal className="flex flex-wrap items-center gap-6">
            <div className="flex -space-x-3 space-x-reverse">
              {testimonials.slice(0, 5).map((t, i) => (
                <Avatar key={i} t={t} className="border-2 border-background" />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-2xl font-black text-sage-950">{toFa(avg.toFixed(1)).replace(".", "٫")}</span>
                <Star className="size-5 fill-amber-400 text-amber-400" />
              </div>
              <p className="text-xs text-sage-900/55">میانگین رضایت مراجعان از ۵</p>
            </div>
          </Reveal>
        </div>

        {/* Desktop: animated card stack */}
        <Reveal className="relative hidden h-[460px] lg:block" delay={0.2}>
          <div dir="ltr" className="absolute inset-0 flex items-center justify-center">
            <CardSwap width={440} height={300} cardDistance={46} verticalDistance={56} delay={4500} theme="light" skewAmount={4} cardRadius={28}>
              {testimonials.map((t, i) => (
                <Card key={i}>
                  <TestimonialBody t={t} />
                </Card>
              ))}
            </CardSwap>
          </div>
        </Reveal>

        {/* Mobile / tablet: simple swipeable row */}
        <div data-lenis-prevent className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:hidden">
          {testimonials.map((t, i) => (
            <div key={i} className="w-[85%] max-w-sm shrink-0 snap-center rounded-[1.75rem] bg-white ring-1 ring-sage-100">
              <TestimonialBody t={t} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
