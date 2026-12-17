import type { MetadataRoute } from "next";
import { destinations } from "@/content/destinations";
import { posts } from "@/content/posts";
import { products } from "@/content/products";
import { checklists } from "@/content/resources";
import { site } from "@/content/site";
import { stays } from "@/content/stays";
import { tutorials } from "@/content/tutorials";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/destinations",
    "/experiences",
    "/stays",
    "/blog",
    "/shop",
    "/culture",
    "/free-content",
    "/glossary",
    "/tutorials",
    "/how-it-works",
    "/about",
    "/contact",
    "/privacy",
    ...destinations.map((d) => `/destinations/${d.slug}`),
    ...stays.map((s) => `/stays/${s.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
    ...products.map((p) => `/shop/${p.slug}`),
    ...checklists.map((c) => `/free-content/${c.slug}`),
    ...tutorials.map((t) => `/tutorials/${t.slug}`),
  ];
  return pages.map((path) => ({ url: `${site.url}${path}` }));
}
