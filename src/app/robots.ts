import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account", "/admin", "/bookings/", "/orders/", "/cart"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
