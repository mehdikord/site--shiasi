import Link from "next/link";
import { ArrowUpLeft, Award, BadgeCheck, GraduationCap, HeartHandshake, ScrollText, UsersRound } from "lucide-react";
import TiltedCard from "@/components/reactbits/TiltedCard";
import ScrollVelocity from "@/components/reactbits/ScrollVelocity";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/server/settings";
import { getAbout } from "@/lib/server/queries/site";
import { toFa } from "@/lib/format";

const iconMap = {
  badge: BadgeCheck,
  users: UsersRound,
  award: Award,
  certificate: ScrollText,
  heart: HeartHandshake,
  graduation: GraduationCap,
} as const;

export async function CredentialsSection() {
  const [{ general, about }, { education, credentials, stats }] = await Promise.all([getSettings(), getAbout()]);
  const approaches = about.approaches;
  const years = stats.find((s) => s.label.includes("سال"));
  return (
    <section id="credentials" className="relative overflow-hidden bg-sand-100/70 pt-24 md:pt-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="relative mx-auto w-full max-w-[440px]">
          <div aria-hidden="true" className="absolute -inset-6 -z-0 rounded-[3rem] bg-gradient-to-br from-sage-200/70 via-lavender-200/50 to-sand-200/60 blur-2xl" />
          <TiltedCard
            imageSrc="/images/doctor-2.jpg"
            altText={general.instructorName}
            containerHeight="540px"
            containerWidth="100%"
            imageHeight="540px"
            imageWidth="100%"
            rotateAmplitude={7}
            scaleOnHover={1.03}
            showTooltip={false}
            flipOnClick={false}
            gyroscope={false}
            glare={0.25}
            radius={36}
            displayOverlayContent
            overlayContent={
              <div className="absolute inset-x-4 bottom-4 rounded-3xl bg-white/85 p-4 text-sage-950 backdrop-blur-md" dir="rtl">
                <p className="text-lg font-extrabold">{general.instructorName}</p>
                <p className="text-xs text-sage-700">دکتری تخصصی روانشناسی بالینی</p>
              </div>
            }
          />
          {years && (
            <div className="animate-float-soft absolute -start-4 top-10 z-10 rounded-2xl bg-white px-4 py-3 shadow-xl md:-start-10">
              <p className="text-2xl font-black text-sage-700">
                {toFa(years.value)}
                {years.suffix}
              </p>
              <p className="text-xs text-sage-900/60">{years.label}</p>
            </div>
          )}
          {about.licenseNumber && (
          <div className="animate-float-soft absolute -end-3 top-1/2 z-10 flex items-center gap-2 rounded-2xl bg-sage-800 px-4 py-3 text-white shadow-xl md:-end-8" style={{ animationDelay: "1.5s" }}>
            <BadgeCheck className="size-5 text-sage-200" />
            <span className="text-xs font-medium">دارای پروانه‌ی رسمی</span>
          </div>
          )}
        </Reveal>

        <div className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="رزومه، افتخارات و مجوزها"
            title={
              <>
                علم، تجربه و <span className="text-sage-600">همدلی</span> در کنار هم
              </>
            }
            description={general.instructorBio}
          />

          {education.length > 0 && (
          <Reveal stagger={0.08} className="grid gap-3 sm:grid-cols-3">
            {education.map((e) => (
              <div key={e.title} className="rounded-2xl bg-white p-4 ring-1 ring-sage-100">
                <span className="text-xs font-bold text-sage-500">{e.year}</span>
                <p className="mt-1 text-sm leading-6 font-bold text-sage-950">{e.title}</p>
                <p className="mt-1 text-xs text-sage-900/55">{e.place}</p>
              </div>
            ))}
          </Reveal>
          )}

          {credentials.length > 0 && (
          <Reveal stagger={0.06} className="grid gap-3 sm:grid-cols-2">
            {credentials.map((c) => {
              const Icon = iconMap[c.icon as keyof typeof iconMap] ?? BadgeCheck;
              return (
                <div key={c.title} className="flex items-center gap-3 rounded-2xl border border-sage-100 bg-white/60 p-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-100 text-sage-700">
                    <Icon className="size-5" strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-sage-950">{c.title}</p>
                    <p className="text-xs text-sage-900/55">{c.detail}</p>
                  </div>
                </div>
              );
            })}
          </Reveal>
          )}

          <div>
            <Button asChild className="h-12 rounded-full bg-sage-700 px-7 hover:bg-sage-800">
              <Link href="/about">
                آشنایی کامل با {general.instructorName}
                <ArrowUpLeft className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {approaches.length > 0 ? (
      <div className="mt-20 border-y border-sage-200/70 bg-white/40 py-6 md:mt-28" dir="ltr">
        <ScrollVelocity
          texts={[approaches.join("  ✦  ") + "  ✦  "]}
          velocity={40}
          className="px-4 text-3xl font-black text-sage-800/80 md:text-5xl"
          fadeEdges
        />
      </div>
      ) : (
        <div className="pb-24 md:pb-32" />
      )}
    </section>
  );
}
