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

export default function HomePage() {
  return (
    <>
      <Hero />
      <IntroSection />
      <ServicesSection />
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
