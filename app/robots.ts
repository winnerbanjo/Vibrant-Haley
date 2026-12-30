import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots { const local = (process.env.NEXT_PUBLIC_SITE_URL ?? "").includes("localhost"); return { rules: { userAgent: "*", disallow: local ? "/" : undefined }, sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://vibranthaleyskincare.com"}/sitemap.xml` }; }
