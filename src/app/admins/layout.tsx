import type { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "پنل مدیریت", template: "%s | پنل مدیریت drshiasi" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminsRootLayout({ children }: LayoutProps<"/admins">) {
  return <div className="admin-root flex min-h-svh flex-1 flex-col bg-[oklch(0.982_0.006_85)]">{children}</div>;
}
