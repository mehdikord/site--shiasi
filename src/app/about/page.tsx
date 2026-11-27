import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, BadgeCheck, BookOpen, CalendarCheck, GraduationCap, HeartHandshake, Quote, ScrollText, Trophy, UsersRound } from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import ScrollVelocity from "@/components/reactbits/ScrollVelocity";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { approaches, credentials, education, honors, stats, timeline } from "@/lib/data/about";

export const metadata: Metadata = {
  title: "درباره دکتر یاسمن شیاسی",
  description: "معرفی، سوابق تحصیلی و حرفه‌ای، مجوزها و دستاوردهای دکتر یاسمن شیاسی، روانشناس بالینی و روان‌درمانگر.",
};

const iconMap = {
  badge: BadgeCheck,
  users: UsersRound,
  award: Award,
  certificate: ScrollText,
  heart: HeartHandshake,
  graduation: GraduationCap,
} as const;

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="درباره‌ی دکتر یاسمن شیاسی"
        description="روانشناس بالینی، روان‌درمانگر و مدرس؛ با این باور که هر انسانی شایسته‌ی شنیده‌شدن و فرصتی دوباره برای رشد است."
        image="/images/tree.jpg"
        eyebrow="معرفی"
        crumbs={[{ label: "درباره دکتر" }]}
      />

      {/* Bio */}
      <section className="py-20 md:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[2.5rem]">
              <Image src="/images/doctor-2.jpg" alt="دکتر یاسمن شیاسی" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover object-top" />
            </div>
            <div className="absolute -bottom-6 start-0 hidden w-48 overflow-hidden rounded-[1.75rem] border-[6px] border-background shadow-xl sm:block lg:-start-4">
              <div className="relative aspect-square">
                <Image src="/images/office-5.jpg" alt="" fill sizes="200px" className="object-cover" />
              </div>
            </div>
            <div className="animate-float-soft absolute end-2 top-10 rounded-2xl bg-white px-5 py-4 shadow-xl lg:-end-4">
              <p className="text-xs text-sage-900/55">شماره نظام روانشناسی</p>
              <p className="text-lg font-black text-sage-800">۱۲۳۴۵</p>
            </div>
          </Reveal>

          <div className="flex flex-col gap-6">
            <SectionHeading
              eyebrow="داستان من"
              title={
                <>
                  سلام، من <span className="text-sage-600">یاسمن شیاسی</span> هستم
                </>
              }
            />
            <Reveal stagger={0.1} className="flex flex-col gap-4 leading-9 text-sage-900/75">
              <p>
                بیش از پانزده سال است که در کنار انسان‌هایی هستم که با اضطراب، افسردگی، سوگ، تروما و چالش‌های ارتباطی دست‌وپنجه نرم می‌کنند. دکتری تخصصی روانشناسی بالینی را از دانشگاه علوم پزشکی ایران گرفته‌ام و سال‌ها در بیمارستان و مراکز مشاوره‌ی دانشگاهی کار کرده‌ام.
              </p>
              <p>
                در کارم از رویکردهای مبتنی بر شواهد مانند درمان شناختی‌رفتاری، طرحواره‌درمانی، ACT و زوج‌درمانی هیجان‌مدار استفاده می‌کنم؛ اما باور دارم مهم‌ترین عامل درمان، رابطه‌ای امن، صادق و همدلانه است.
              </p>
              <p>
                در کنار درمان، آموزش را هم دوست دارم. دوره‌های تخصصی‌ام را برای درمانگرانی طراحی کرده‌ام که می‌خواهند علم و انسانیت را با هم به اتاق درمان بیاورند.
              </p>
            </Reveal>
            <div className="flex flex-wrap gap-2">
              {approaches.map((a) => (
                <span key={a} className="rounded-full bg-lavender-100 px-3.5 py-1.5 text-xs font-semibold text-lavender-700">
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="pb-20">
        <div className="container-x">
          <Reveal stagger={0.1} className="grid grid-cols-2 gap-4 rounded-[2.25rem] bg-sage-900 p-6 text-white md:grid-cols-4 md:p-10">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1 py-3 text-center">
                <span className="text-4xl font-black text-sage-200 md:text-5xl">
                  <CountUp to={s.value} duration={2.2} separator="٬" suffix={s.suffix} persianDigits />
                </span>
                <span className="text-sm text-white/65">{s.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Education + Experience */}
      <section className="bg-sand-100/70 py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <SectionHeading eyebrow="تحصیلات" title="سوابق تحصیلی" />
            <Reveal stagger={0.12} as="ol" className="relative flex flex-col gap-5 border-s-2 border-sage-200 ps-8">
              {education.map((e) => (
                <li key={e.title} className="relative rounded-2xl bg-white p-5 ring-1 ring-sage-100">
                  <span className="absolute top-6 -start-[42px] grid size-5 place-items-center rounded-full border-4 border-sand-100 bg-sage-600" />
                  <span className="text-xs font-bold text-sage-500">{e.year}</span>
                  <h3 className="mt-1 font-bold text-sage-950">{e.title}</h3>
                  <p className="mt-1 text-sm text-sage-900/60">{e.place}</p>
                </li>
              ))}
            </Reveal>
          </div>
          <div className="flex flex-col gap-8">
            <SectionHeading eyebrow="تجربه" title="سوابق حرفه‌ای" />
            <Reveal stagger={0.12} as="ol" className="relative flex flex-col gap-5 border-s-2 border-sage-200 ps-8">
              {timeline.map((t) => (
                <li key={t.title} className="relative rounded-2xl bg-white p-5 ring-1 ring-sage-100">
                  <span className="absolute top-6 -start-[42px] grid size-5 place-items-center rounded-full border-4 border-sand-100 bg-lavender-500" />
                  <span className="text-xs font-bold text-lavender-700">{t.year}</span>
                  <h3 className="mt-1 font-bold text-sage-950">{t.title}</h3>
                  <p className="mt-1 text-sm leading-7 text-sage-900/60">{t.text}</p>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Credentials */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="مجوزها و گواهینامه‌ها"
            title={
              <>
                مجوزهای رسمی و <span className="text-sage-600">گواهی‌های بین‌المللی</span>
              </>
            }
          />
          <Reveal stagger={0.08} className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {credentials.map((c) => {
              const Icon = iconMap[c.icon];
              return (
                <div
                  key={c.title}
                  className="group relative overflow-hidden rounded-[1.75rem] bg-white p-7 ring-1 ring-sage-100 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(30,70,64,0.4)]"
                >
                  <div aria-hidden="true" className="absolute -top-16 -end-16 size-40 rounded-full bg-sage-100 transition-transform duration-700 group-hover:scale-150" />
                  <span className="relative grid size-14 place-items-center rounded-2xl bg-sage-700 text-white">
                    <Icon className="size-7" strokeWidth={1.6} />
                  </span>
                  <h3 className="relative mt-5 text-lg font-bold text-sage-950">{c.title}</h3>
                  <p className="relative mt-1 text-sm text-sage-900/55">{c.detail}</p>
                </div>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* Honors */}
      <section className="relative overflow-hidden bg-sage-900 py-20 text-white md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-6">
            <SectionHeading tone="dark" eyebrow="افتخارات" title="دستاوردها و فعالیت‌های علمی" />
            <Reveal className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
              <Quote className="size-8 -scale-x-100 text-sage-300" />
              <p className="mt-3 leading-8 text-white/80">
                «درمان، سفری است که دو نفر با هم آغاز می‌کنند؛ یکی با نقشه و دیگری با شجاعت قدم برداشتن.»
              </p>
            </Reveal>
          </div>
          <Reveal stagger={0.1} className="grid gap-4 sm:grid-cols-2">
            {honors.map((h, i) => (
              <div key={h.title} className="flex flex-col gap-4 rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6">
                <span className="grid size-12 place-items-center rounded-2xl bg-sage-300/15 text-sage-200">
                  {i === 1 ? <BookOpen className="size-6" /> : <Trophy className="size-6" />}
                </span>
                <span className="text-xs font-bold text-sage-300">{h.year}</span>
                <p className="leading-7 font-semibold">{h.title}</p>
              </div>
            ))}
          </Reveal>
        </div>
        <div className="mt-16" dir="ltr">
          <ScrollVelocity texts={["آرامش  ✦  شناخت  ✦  پذیرش  ✦  رشد  ✦  امید  ✦  "]} velocity={35} className="px-4 text-4xl font-black text-white/15 md:text-6xl" />
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container-x">
          <Reveal className="flex flex-col items-center gap-6 rounded-[2.5rem] bg-gradient-to-br from-sage-100 via-sand-100 to-lavender-100 p-10 text-center md:p-16">
            <h2 className="max-w-2xl text-3xl leading-[1.5] font-black text-sage-950 md:text-4xl">آماده‌اید اولین قدم را برداریم؟</h2>
            <p className="max-w-xl leading-8 text-sage-900/65">یک جلسه‌ی آشنایی کافی است تا ببینیم چطور می‌توانیم با هم کار کنیم.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild className="h-12 rounded-full bg-sage-700 px-7 hover:bg-sage-800">
                <Link href="/contact#booking">
                  <CalendarCheck className="size-4" />
                  رزرو نوبت
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full border-sage-300 px-7">
                <Link href="/courses">مشاهده دوره‌ها</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
