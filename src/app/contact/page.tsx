import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Smartphone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { ConsultationForm } from "@/components/shared/consultation-form";
import { BookingWidget } from "@/components/shared/booking-widget";
import { socialIconMap } from "@/components/shared/social-icons";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباط با مجموعه‌ی دکتر یاسمن شیاسی، آدرس دفتر روی نقشه، رزرو نوبت و درخواست مشاوره‌ی رایگان.",
};

const { lat, lng } = site.map;
const bbox = [lng - 0.012, lat - 0.007, lng + 0.012, lat + 0.007].join("%2C");
const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

const channels = [
  { icon: Phone, label: "تلفن دفتر", value: site.phone, href: site.phoneHref, ltr: true },
  { icon: Smartphone, label: "موبایل و پیامک", value: site.mobile, href: site.mobileHref, ltr: true },
  { icon: MessageCircle, label: "واتساپ", value: "گفت‌وگوی مستقیم", href: site.whatsappHref },
  { icon: Mail, label: "ایمیل", value: site.email, href: `mailto:${site.email}` },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="با ما در ارتباط باشید"
        description="برای رزرو نوبت، دریافت مشاوره‌ی رایگان یا هر پرسشی، از هر راهی که راحت‌ترید با ما تماس بگیرید."
        image="/images/office-1.jpg"
        eyebrow="تماس با ما"
        crumbs={[{ label: "تماس" }]}
      />

      <section className="py-14 md:py-20">
        <div className="container-x">
          <Reveal stagger={0.08} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((c) => (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex items-center gap-4 rounded-[1.75rem] bg-white p-5 ring-1 ring-sage-100 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(30,70,64,0.4)]"
              >
                <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-sage-100 text-sage-700 transition-colors duration-500 group-hover:bg-sage-700 group-hover:text-white">
                  <c.icon className="size-6" strokeWidth={1.7} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs text-sage-900/55">{c.label}</span>
                  <span className="font-bold text-sage-950" dir={c.ltr ? "ltr" : undefined}>
                    {c.value}
                  </span>
                </span>
              </a>
            ))}
          </Reveal>

          {/* Map + address */}
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Reveal className="relative min-h-[380px] overflow-hidden rounded-[2rem] ring-1 ring-sage-100 lg:min-h-[460px]">
              <iframe
                title="موقعیت دفتر دکتر یاسمن شیاسی روی نقشه"
                src={mapSrc}
                loading="lazy"
                className="absolute inset-0 h-full w-full border-0 [filter:saturate(0.55)_sepia(0.12)]"
              />
              <Button asChild className="absolute bottom-4 start-4 h-11 rounded-full bg-sage-700 px-5 shadow-xl hover:bg-sage-800">
                <a href={directions} target="_blank" rel="noopener noreferrer">
                  <Navigation className="size-4" />
                  مسیریابی
                </a>
              </Button>
            </Reveal>

            <Reveal stagger={0.1} className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-[2rem] bg-white p-6 ring-1 ring-sage-100">
                <h3 className="flex items-center gap-2 font-bold text-sage-950">
                  <MapPin className="size-5 text-sage-600" />
                  آدرس دفتر
                </h3>
                <p className="leading-8 text-sage-900/70">{site.address}</p>
                <p className="text-xs text-sage-900/50">پارکینگ عمومی در ۵۰ متری · دسترسی آسان با مترو (ایستگاه میرداماد)</p>
              </div>
              <div className="flex flex-col gap-3 rounded-[2rem] bg-white p-6 ring-1 ring-sage-100">
                <h3 className="flex items-center gap-2 font-bold text-sage-950">
                  <Clock className="size-5 text-sage-600" />
                  ساعات کاری
                </h3>
                <ul className="flex flex-col divide-y divide-sage-100 text-sm">
                  {site.hours.map((h) => (
                    <li key={h.day} className="flex justify-between py-2.5">
                      <span className="text-sage-900/70">{h.day}</span>
                      <span className="font-semibold text-sage-900">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-4 rounded-[2rem] bg-sage-900 p-6 text-white">
                <h3 className="font-bold">ما را در شبکه‌های اجتماعی دنبال کنید</h3>
                <div className="grid grid-cols-2 gap-2">
                  {site.socials.map((s) => {
                    const Icon = socialIconMap[s.key];
                    return (
                      <a
                        key={s.key}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm transition hover:bg-white/10"
                      >
                        <Icon className="size-4 text-sage-200" />
                        {s.name}
                      </a>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Booking + free consultation */}
      <section id="booking" className="scroll-mt-24 bg-sand-100/70 py-20 md:py-28">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-8">
            <SectionHeading
              eyebrow="رزرو نوبت"
              title={
                <>
                  نوبت جلسه‌ی <span className="text-sage-600">حضوری یا آنلاین</span> خود را رزرو کنید
                </>
              }
              description="روز و ساعت مناسب را انتخاب کنید؛ پس از ثبت، پیامک تأیید برای شما ارسال می‌شود."
            />
            <Reveal>
              <BookingWidget />
            </Reveal>
          </div>
          <div id="free-consultation" className="flex scroll-mt-24 flex-col gap-8">
            <SectionHeading
              eyebrow="مشاوره‌ی رایگان"
              title="مطمئن نیستید از کجا شروع کنید؟"
              description="نام و شماره‌ی خود را بگذارید تا در یک تماس کوتاه و رایگان، بهترین مسیر را با هم انتخاب کنیم."
            />
            <Reveal className="rounded-[2rem] bg-white p-6 ring-1 ring-sage-100 md:p-8">
              <ConsultationForm withTopic />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
