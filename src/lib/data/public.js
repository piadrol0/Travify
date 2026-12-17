import "server-only";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { prisma } from "../db.js";
import { TAGS } from "../cache-tags.js";

/*
 * Read-only queries for public pages.
 *
 * Results are cached in the Next.js data cache and tagged, so admin edits
 * invalidate them instantly (updateTag) while normal traffic never hits the DB twice.
 * Every exported function awaits `connection()` first: pages that read the database
 * are rendered at request time, so `next build` does not need database access.
 *
 * Cached values are JSON-serialised, therefore all dates are returned as ISO strings.
 */

const HOUR = 3600;

const iso = (d) => (d instanceof Date ? d.toISOString() : d ?? null);

const destinationCard = {
  id: true,
  slug: true,
  title: true,
  location: true,
  country: true,
  landscape: true,
  summary: true,
  image: true,
  imageAlt: true,
  priceFrom: true,
  durationDays: true,
};

const postCard = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  image: true,
  imageAlt: true,
  category: true,
  publishedAt: true,
};

const mapPost = (p) => (p ? { ...p, publishedAt: iso(p.publishedAt) } : null);

// ---------------------------------------------------------------
// Destinations
// ---------------------------------------------------------------

const cachedFeaturedDestinations = unstable_cache(
  async (limit) =>
    prisma.destination.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      take: limit,
      select: destinationCard,
    }),
  ["featured-destinations"],
  { tags: [TAGS.destinations], revalidate: HOUR }
);

export async function getFeaturedDestinations(limit = 8) {
  await connection();
  return cachedFeaturedDestinations(limit);
}

const SORTS = {
  recommended: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  "price-asc": [{ priceFrom: { sort: "asc", nulls: "last" } }, { title: "asc" }],
  "price-desc": [{ priceFrom: { sort: "desc", nulls: "last" } }, { title: "asc" }],
  name: [{ title: "asc" }],
  newest: [{ createdAt: "desc" }],
};

const cachedSearchDestinations = unstable_cache(
  async ({ q, landscape, country, sort, page, perPage, maxPrice }) => {
    const where = { published: true };
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { country: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
      ];
    }
    if (landscape) where.landscape = landscape;
    if (country) where.country = { equals: country, mode: "insensitive" };
    if (maxPrice) where.priceFrom = { lte: maxPrice };
    const [total, items] = await prisma.$transaction([
      prisma.destination.count({ where }),
      prisma.destination.findMany({
        where,
        orderBy: SORTS[sort] || SORTS.recommended,
        skip: (page - 1) * perPage,
        take: perPage,
        select: destinationCard,
      }),
    ]);
    return { total, items, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
  },
  ["search-destinations"],
  { tags: [TAGS.destinations], revalidate: HOUR }
);

export async function searchDestinations({ q = "", landscape = null, country = null, sort = "recommended", page = 1, perPage = 9, maxPrice = null } = {}) {
  await connection();
  return cachedSearchDestinations({ q: q.trim().slice(0, 80), landscape, country: country || null, sort, page: Math.max(1, page), perPage, maxPrice });
}

const cachedDestinationCountries = unstable_cache(
  async () => {
    const rows = await prisma.destination.groupBy({ by: ["country"], where: { published: true }, _count: { _all: true }, orderBy: { country: "asc" } });
    return rows.map((r) => ({ country: r.country, count: r._count._all }));
  },
  ["destination-countries"],
  { tags: [TAGS.destinations], revalidate: HOUR }
);

/** Countries that have published destinations, A to Z, with how many each. */
export async function getDestinationCountries() {
  await connection();
  return cachedDestinationCountries();
}

const cachedDestinationBySlug = unstable_cache(
  async (slug) =>
    prisma.destination.findFirst({
      where: { slug, published: true },
      select: { ...destinationCard, description: true, highlights: true, updatedAt: true },
    }),
  ["destination-by-slug"],
  { tags: [TAGS.destinations], revalidate: HOUR }
);

export async function getDestinationBySlug(slug) {
  await connection();
  const d = await cachedDestinationBySlug(String(slug).slice(0, 100));
  return d ? { ...d, updatedAt: iso(d.updatedAt) } : null;
}

const cachedRelatedDestinations = unstable_cache(
  async (id, landscape) => {
    const same = await prisma.destination.findMany({
      where: { published: true, id: { not: id }, landscape },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 3,
      select: destinationCard,
    });
    if (same.length >= 3) return same;
    const others = await prisma.destination.findMany({
      where: { published: true, id: { notIn: [id, ...same.map((d) => d.id)] } },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 3 - same.length,
      select: destinationCard,
    });
    return [...same, ...others];
  },
  ["related-destinations"],
  { tags: [TAGS.destinations], revalidate: HOUR }
);

export async function getRelatedDestinations(destination) {
  await connection();
  return cachedRelatedDestinations(destination.id, destination.landscape);
}

// ---------------------------------------------------------------
// Stays
// ---------------------------------------------------------------

const stayCard = {
  id: true,
  code: true,
  slug: true,
  name: true,
  location: true,
  description: true,
  image: true,
  imageAlt: true,
  pricePerNight: true,
  maxGuests: true,
  amenities: true,
};

const cachedStays = unstable_cache(
  async () =>
    prisma.stay.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
      take: 24,
      select: stayCard,
    }),
  ["stays"],
  { tags: [TAGS.stays], revalidate: HOUR }
);

export async function getStays() {
  await connection();
  return cachedStays();
}

const cachedStayBySlug = unstable_cache(
  async (slug) =>
    prisma.stay.findFirst({
      where: { slug, published: true },
      select: { ...stayCard, details: true, updatedAt: true },
    }),
  ["stay-by-slug"],
  { tags: [TAGS.stays], revalidate: HOUR }
);

export async function getStayBySlug(slug) {
  await connection();
  const st = await cachedStayBySlug(String(slug).slice(0, 100));
  return st ? { ...st, updatedAt: iso(st.updatedAt) } : null;
}

// ---------------------------------------------------------------
// Landscapes (home "browse by landscape")
// ---------------------------------------------------------------

const cachedLandscapeSummary = unstable_cache(
  async () => {
    const rows = await prisma.destination.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      select: { landscape: true, image: true, imageAlt: true },
    });
    const map = new Map();
    for (const r of rows) {
      const entry = map.get(r.landscape) || { landscape: r.landscape, count: 0, image: r.image, imageAlt: r.imageAlt };
      entry.count += 1;
      map.set(r.landscape, entry);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  },
  ["landscape-summary"],
  { tags: [TAGS.destinations], revalidate: HOUR }
);

export async function getLandscapeSummary() {
  await connection();
  return cachedLandscapeSummary();
}

// ---------------------------------------------------------------
// Blog
// ---------------------------------------------------------------

const cachedLatestPosts = unstable_cache(
  async (limit) =>
    prisma.post.findMany({
      where: { published: true, publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: postCard,
    }),
  ["latest-posts"],
  { tags: [TAGS.posts], revalidate: 600 }
);

export async function getLatestPosts(limit = 3) {
  await connection();
  return (await cachedLatestPosts(limit)).map(mapPost);
}

const cachedListPosts = unstable_cache(
  async ({ category, page, perPage, q }) => {
    const where = { published: true, publishedAt: { lte: new Date() } };
    if (category) where.category = category;
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { excerpt: { contains: q, mode: "insensitive" } },
      ];
    }
    const [total, items] = await prisma.$transaction([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
        select: postCard,
      }),
    ]);
    return { total, items, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
  },
  ["list-posts"],
  { tags: [TAGS.posts], revalidate: 600 }
);

export async function listPosts({ category = null, page = 1, perPage = 9, q = "" } = {}) {
  await connection();
  const result = await cachedListPosts({ category, page: Math.max(1, page), perPage, q: q.trim().slice(0, 80) });
  return { ...result, items: result.items.map(mapPost) };
}

const cachedPostBySlug = unstable_cache(
  async (slug) =>
    prisma.post.findFirst({
      where: { slug, published: true, publishedAt: { lte: new Date() } },
      select: { ...postCard, content: true, authorName: true, updatedAt: true },
    }),
  ["post-by-slug"],
  { tags: [TAGS.posts], revalidate: 600 }
);

export async function getPostBySlug(slug) {
  await connection();
  const p = await cachedPostBySlug(String(slug).slice(0, 100));
  return p ? { ...mapPost(p), updatedAt: iso(p.updatedAt) } : null;
}

const cachedRelatedPosts = unstable_cache(
  async (id, category) =>
    prisma.post.findMany({
      where: { published: true, publishedAt: { lte: new Date() }, id: { not: id } },
      orderBy: [{ publishedAt: "desc" }],
      take: 12,
      select: postCard,
    }).then((list) => [...list.filter((p) => p.category === category), ...list.filter((p) => p.category !== category)].slice(0, 3)),
  ["related-posts"],
  { tags: [TAGS.posts], revalidate: 600 }
);

export async function getRelatedPosts(post) {
  await connection();
  return (await cachedRelatedPosts(post.id, post.category)).map(mapPost);
}

// ---------------------------------------------------------------
// Testimonials & settings
// ---------------------------------------------------------------

const cachedTestimonials = unstable_cache(
  async () =>
    prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: 10,
      select: { id: true, quote: true, author: true, role: true, avatar: true, rating: true },
    }),
  ["testimonials"],
  { tags: [TAGS.testimonials], revalidate: HOUR }
);

export async function getTestimonials() {
  await connection();
  return cachedTestimonials();
}

export const DEFAULT_SETTINGS = {
  contactEmail: "armanem84@gmail.com",
  contactPhone: "(+98) 933 12 19 688",
  contactAddress: "Tehran, Iran",
  facebookUrl: null,
  twitterUrl: null,
  instagramUrl: null,
  linkedinUrl: null,
};

const cachedSettings = unstable_cache(
  async () => {
    const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    if (!row) return DEFAULT_SETTINGS;
    const { id: _id, updatedAt: _u, ...rest } = row;
    return rest;
  },
  ["site-settings"],
  { tags: [TAGS.settings], revalidate: HOUR }
);

export async function getSiteSettings() {
  await connection();
  return cachedSettings();
}

// ---------------------------------------------------------------
// Search suggestions (header search box)
// ---------------------------------------------------------------

const cachedSuggestions = unstable_cache(
  async (q) => {
    const contains = { contains: q, mode: "insensitive" };
    const [destinations, posts, stays] = await Promise.all([
      prisma.destination.findMany({
        where: { published: true, OR: [{ title: contains }, { location: contains }, { country: contains }] },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
        take: 5,
        select: { slug: true, title: true, location: true, country: true },
      }),
      prisma.post.findMany({
        where: { published: true, publishedAt: { lte: new Date() }, title: contains },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: { slug: true, title: true },
      }),
      prisma.stay.findMany({
        where: { published: true, OR: [{ name: contains }, { location: contains }] },
        orderBy: { sortOrder: "asc" },
        take: 3,
        select: { slug: true, name: true, location: true },
      }),
    ]);
    return { destinations, posts, stays };
  },
  ["search-suggestions"],
  { tags: [TAGS.destinations, TAGS.posts, TAGS.stays], revalidate: 600 }
);

export async function getSearchSuggestions(q) {
  const term = String(q || "").trim().slice(0, 60);
  if (term.length < 2) return { destinations: [], posts: [], stays: [] };
  return cachedSuggestions(term.toLowerCase());
}

// ---------------------------------------------------------------
// Sitemap
// ---------------------------------------------------------------

// ---------------------------------------------------------------
// Shop
// ---------------------------------------------------------------

const productCard = {
  id: true,
  slug: true,
  name: true,
  category: true,
  summary: true,
  price: true,
  icon: true,
  image: true,
  imageAlt: true,
  inStock: true,
};

const cachedProducts = unstable_cache(
  async (category) =>
    prisma.product.findMany({
      where: { published: true, ...(category ? { category } : {}) },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: 60,
      select: productCard,
    }),
  ["products"],
  { tags: [TAGS.products], revalidate: HOUR }
);

/** Published products, optionally for one category (BAGS, WATER, ON_THE_ROAD). */
export async function getProducts({ category = null } = {}) {
  await connection();
  return cachedProducts(category);
}

const cachedProductBySlug = unstable_cache(
  async (slug) => prisma.product.findFirst({ where: { slug, published: true }, select: { ...productCard, details: true } }),
  ["product-by-slug"],
  { tags: [TAGS.products], revalidate: HOUR }
);

export async function getProductBySlug(slug) {
  await connection();
  return cachedProductBySlug(String(slug || "").slice(0, 80));
}

/** Up to `limit` other products, same category first. */
export async function getRelatedProducts(product, limit = 3) {
  const all = await getProducts();
  const others = all.filter((p) => p.id !== product.id);
  return [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category)].slice(0, limit);
}

// ---------------------------------------------------------------
// Culture notes: trips and stays per country
// ---------------------------------------------------------------

const cachedPlacesByCountry = unstable_cache(
  async () => {
    const [destinations, stays] = await Promise.all([
      prisma.destination.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
        select: { slug: true, title: true, country: true },
      }),
      prisma.stay.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { slug: true, name: true, location: true },
      }),
    ]);
    return { destinations, stays };
  },
  ["places-by-country"],
  { tags: [TAGS.destinations, TAGS.stays], revalidate: HOUR }
);

/**
 * Published trips and stays in a country. Destinations have a country field; a stay's
 * location ends with its country ("Senggigi, Lombok, Indonesia").
 */
export async function getPlacesInCountries(countries) {
  await connection();
  const { destinations, stays } = await cachedPlacesByCountry();
  const norm = (s) => String(s || "").trim().toLowerCase();
  return Object.fromEntries(
    countries.map((country) => [
      country,
      [
        ...destinations.filter((d) => norm(d.country) === norm(country)).map((d) => ({ href: `/destinations/${d.slug}`, label: d.title })),
        ...stays.filter((s) => norm(s.location.split(",").at(-1)) === norm(country)).map((s) => ({ href: `/stays/${s.slug}`, label: s.name })),
      ],
    ])
  );
}

export async function getSitemapEntries() {
  await connection();
  const [destinations, posts, stays, products] = await Promise.all([
    prisma.destination.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.post.findMany({ where: { published: true, publishedAt: { lte: new Date() } }, select: { slug: true, updatedAt: true } }),
    prisma.stay.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);
  return { destinations, posts, stays, products };
}
