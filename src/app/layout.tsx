import type { Metadata, Viewport } from "next";
import { Fraunces, Vazirmatn } from "next/font/google";
import { Direction } from "radix-ui";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getSettings } from "@/lib/server/settings";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazir",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { general, seo } = await getSettings();
  const defaultTitle = `${general.siteName} | ${general.siteTitle}`;
  return {
    metadataBase: new URL(process.env.APP_URL ?? "https://drshiasi.ir"),
    title: { default: defaultTitle, template: seo.titleTemplate.includes("%s") ? seo.titleTemplate : `%s | ${general.siteName}` },
    description: general.description,
    keywords: seo.keywords,
    applicationName: general.brand || general.siteName,
    openGraph: { type: "website", locale: "fa_IR", siteName: general.siteName, title: defaultTitle, description: general.description },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f5f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${fraunces.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Direction.Provider dir="rtl">
          <TooltipProvider>
            {children}
            <Toaster position="top-center" dir="rtl" richColors closeButton />
          </TooltipProvider>
        </Direction.Provider>
      </body>
    </html>
  );
}
