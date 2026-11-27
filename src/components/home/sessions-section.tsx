import Image from "next/image";
import { Armchair, Check, Clock, Globe2, MapPin, ShieldCheck, Video } from "lucide-react";
import { BookingWidget } from "@/components/shared/booking-widget";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const sessionTypes = [
  {
    title: "جلسات حضوری",
    icon: Armchair,
    image: "/images/office-1.jpg",
    text: "در دفتری آرام با نور طبیعی و حریم خصوصی کامل، رو در رو و با تمام حضور در کنار شما هستیم.",
    points: [
      { icon: MapPin, label: "تهران، ولیعصر" },
      { icon: Clock, label: "۵۰ تا ۷۵ دقیقه" },
      { icon: ShieldCheck, label: "کاملاً محرمانه" },
    ],
  },
  {
    title: "جلسات آنلاین",
    icon: Video,
    image: "/images/online-2.jpg",
    text: "تماس تصویری امن و باکیفیت؛ برای ایرانیان سراسر جهان و افرادی که برنامه‌ی فشرده دارند.",
    points: [
      { icon: Globe2, label: "از هر کجای جهان" },
      { icon: Clock, label: "۵۰ دقیقه" },
      { icon: ShieldCheck, label: "بستر رمزگذاری‌شده" },
    ],
  },
];

export function SessionsSection() {
  return (
    <section id="sessions" className="relative py-24 md:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="جلسات حضوری و آنلاین"
          title={
            <>
              هر جا که هستید، <span className="text-sage-600">کنار شما</span> هستیم
            </>
          }
          description="نوع جلسه را بر اساس شرایط خود انتخاب کنید و در چند ثانیه نوبت خود را رزرو کنید."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Reveal stagger={0.15} className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            {sessionTypes.map((s) => (
              <article
                key={s.title}
                className="group grid overflow-hidden rounded-[2rem] bg-white ring-1 ring-sage-100 sm:grid-cols-[1fr_1.1fr]"
              >
                <div className="relative min-h-[220px] overflow-hidden">
                  <Image
                    src={s.image}
                    alt={s.title}
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover transition-transform duration-[1.4s] ease-calm group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col gap-4 p-6 md:p-8">
                  <span className="grid size-12 place-items-center rounded-2xl bg-lavender-100 text-lavender-700">
                    <s.icon className="size-6" strokeWidth={1.7} />
                  </span>
                  <h3 className="text-2xl font-extrabold text-sage-950">{s.title}</h3>
                  <p className="text-sm leading-7 text-sage-900/65">{s.text}</p>
                  <ul className="mt-auto flex flex-wrap gap-2">
                    {s.points.map((p) => (
                      <li key={p.label} className="flex items-center gap-1.5 rounded-full bg-sage-50 px-3 py-1.5 text-xs text-sage-800">
                        <p.icon className="size-3.5 text-sage-500" />
                        {p.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[1.5rem] bg-sage-50 px-6 py-5 text-sm text-sage-800">
              {["جلسه‌ی اول: آشنایی و ارزیابی", "انعطاف در زمان‌بندی", "امکان لغو تا ۲۴ ساعت قبل"].map((t) => (
                <span key={t} className="flex items-center gap-2">
                  <Check className="size-4 text-sage-600" />
                  {t}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal className="min-w-0 lg:col-span-5" delay={0.2}>
            <div id="home-booking" className="lg:sticky lg:top-28">
              <BookingWidget />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
