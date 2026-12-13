import { Suspense } from "react";
import { Header, HeaderView } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { getSettings } from "@/lib/server/settings";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { contact } = await getSettings();
  const headerProps = { phone: contact.phone, phoneHref: contact.phoneHref };
  return (
    <>
      {/* Both read the URL (usePathname), which is request data on dynamic routes. */}
      <Suspense fallback={null}>
        <SmoothScroll />
      </Suspense>
      <Suspense fallback={<HeaderView {...headerProps} pathname={null} />}>
        <Header {...headerProps} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
