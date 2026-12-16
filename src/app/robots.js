import { getSiteUrl } from "@/lib/site";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/", "/login", "/signup"] }],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
