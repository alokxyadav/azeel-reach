import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return { rules: { userAgent: "*", allow: ["/", "/docs", "/terms", "/privacy"], disallow: ["/api/", "/dashboard", "/profile", "/outreach", "/saved", "/compose", "/onboarding"] }, sitemap: `${site}/sitemap.xml` };
}
