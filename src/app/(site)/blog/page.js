import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import PostCard from "@/components/blog/PostCard";
import Pagination from "@/components/site/Pagination";
import { listPosts } from "@/lib/data/public";
import { POST_CATEGORIES, categoryFromSlug, CATEGORY_LABELS } from "@/lib/constants";
import styles from "./blog.module.css";

export async function generateMetadata({ searchParams }) {
  const { category } = await searchParams;
  const cat = categoryFromSlug(category);
  return {
    title: cat ? `${CATEGORY_LABELS[cat]} stories` : "Travel stories",
    description: "Travel guides, culture notes and inspiration from the Travify team.",
    alternates: { canonical: cat ? `/blog?category=${category}` : "/blog" },
  };
}

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const category = categoryFromSlug(sp.category);
  const page = Math.max(1, Number.parseInt(typeof sp.page === "string" ? sp.page : "", 10) || 1);
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const result = await listPosts({ category, page, perPage: 9, q });
  const categorySlug = category ? POST_CATEGORIES.find((c) => c.value === category).slug : "";

  return (
    <>
      <PageHero
        title="Although A Picture Is Worth A Thousand Words"
        subtitle="Guides, culture notes and stories from the road."
        crumbs={[{ href: "/", label: "Home" }, { label: "Blog" }]}
      />
      <div className={styles.wrap}>
        <div className={styles.toolbar}>
          <nav aria-label="Categories" className={styles.tabs}>
            <Link href="/blog" className={styles.tab} aria-current={!category ? "page" : undefined}>
              All
            </Link>
            {POST_CATEGORIES.map((c) => (
              <Link
                key={c.value}
                href={`/blog?category=${c.slug}`}
                className={styles.tab}
                aria-current={category === c.value ? "page" : undefined}
              >
                {c.label}
              </Link>
            ))}
          </nav>
          <form action="/blog" className={styles.search} role="search">
            {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
            <label htmlFor="blog-q" className="sr-only">
              Search stories
            </label>
            <input id="blog-q" type="search" name="q" defaultValue={q} placeholder="Search stories" maxLength={80} />
            <button type="submit" className="tv-btn tv-btn-dark">
              Search
            </button>
          </form>
        </div>
        <p className={styles.count} role="status">
          {result.total} {result.total === 1 ? "story" : "stories"}
          {q ? ` for “${q}”` : ""}
        </p>
        {result.items.length > 0 ? (
          <div className={styles.grid}>
            {result.items.map((post) => (
              <PostCard key={post.id} post={post} headingLevel={2} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>No stories found{q ? ` for “${q}”` : " in this category yet"}.</p>
            <Link href="/blog" className="tv-btn tv-btn-dark">
              See all stories
            </Link>
          </div>
        )}
        <Pagination page={result.page} pages={result.pages} basePath="/blog" params={{ category: categorySlug, q }} />
      </div>
    </>
  );
}
