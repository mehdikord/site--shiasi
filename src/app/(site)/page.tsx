import { Hero } from "@/components/home/hero";
import { IntroSection } from "@/components/home/intro-section";
import { ServicesSection } from "@/components/home/services-section";
import { SessionsSection } from "@/components/home/sessions-section";
import { CalmSpaceSection } from "@/components/home/calm-space-section";
import { CoursesSection } from "@/components/home/courses-section";
import { CredentialsSection } from "@/components/home/credentials-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { ArticlesSection } from "@/components/home/articles-section";
import { CtaSection } from "@/components/home/cta-section";
import { getAbout, getServices } from "@/lib/server/queries/site";
import { getSettings } from "@/lib/server/settings";

export default async function HomePage() {
  const [{ general }, { stats }, services] = await Promise.all([getSettings(), getAbout(), getServices()]);

  return (
    <>
      <Hero title={general.siteTitle} slogan={general.slogan} />
      <span id="intro" className="block scroll-mt-24" aria-hidden="true" />
      <IntroSection stats={stats} instructorName={general.instructorName} />
      {services.length > 0 && <ServicesSection services={services} />}
      <SessionsSection />
      <CalmSpaceSection />
      <CoursesSection />
      <CredentialsSection />
      <TestimonialsSection />
      <ArticlesSection />
      <CtaSection />
    </>
  );
}
