import { getSiteUrl } from "@/lib/site";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/", "/login", "/signup", "/forgot-password", "/reset-password"] }],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
