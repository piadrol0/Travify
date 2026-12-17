import { getSitemapEntries } from "@/lib/data/public";
import { getSiteUrl } from "@/lib/site";
import { checklists } from "@/content/checklists";
import { tutorials } from "@/content/tutorials";

const STATIC_PAGES = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/destinations", changeFrequency: "weekly", priority: 0.8 },
  { path: "/stays", changeFrequency: "weekly", priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { path: "/shop", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
  { path: "/culture", changeFrequency: "monthly", priority: 0.6 },
  { path: "/tutorials", changeFrequency: "monthly", priority: 0.6 },
  { path: "/free-content", changeFrequency: "monthly", priority: 0.6 },
  { path: "/glossary", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/credits", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap() {
  const base = getSiteUrl();
  const now = new Date();
  const { destinations, posts, stays, products } = await getSitemapEntries();
  return [
    ...STATIC_PAGES.map((p) => ({ url: `${base}${p.path}`, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...destinations.map((d) => ({ url: `${base}/destinations/${d.slug}`, lastModified: d.updatedAt, changeFrequency: "weekly", priority: 0.7 })),
    ...stays.map((st) => ({ url: `${base}/stays/${st.slug}`, lastModified: st.updatedAt, changeFrequency: "weekly", priority: 0.7 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly", priority: 0.6 })),
    ...products.map((p) => ({ url: `${base}/shop/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly", priority: 0.6 })),
    ...tutorials.map((t) => ({ url: `${base}/tutorials/${t.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.5 })),
    ...checklists.map((c) => ({ url: `${base}/free-content/${c.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.5 })),
  ];
}
