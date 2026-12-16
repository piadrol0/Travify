import { getSitemapEntries } from "@/lib/data/public";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap() {
  const base = getSiteUrl();
  const now = new Date();
  const staticPages = ["", "/destinations", "/blog", "/about"].map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.8,
  }));
  const { destinations, posts } = await getSitemapEntries();
  return [
    ...staticPages,
    ...destinations.map((d) => ({ url: `${base}/destinations/${d.slug}`, lastModified: d.updatedAt, changeFrequency: "weekly", priority: 0.7 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly", priority: 0.6 })),
  ];
}
