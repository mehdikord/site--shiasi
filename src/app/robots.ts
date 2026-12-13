import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.APP_URL ?? "https://drshiasi.ir").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admins", "/api/", "/dl/"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
