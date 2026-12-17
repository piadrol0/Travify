import Link from "next/link";
import { FaSearch } from "react-icons/fa";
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
  const showFeature = page === 1 && !q && result.items.length > 1;
  const [lead, ...rest] = showFeature ? result.items : [null, ...result.items];

  return (
    <>
      <PageHero
        title="Travel stories"
        subtitle="Guides, culture notes and stories from the road, written by our travel team."
        crumbs={[{ href: "/", label: "Home" }, { label: "Stories" }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <div className={styles.toolbar}>
          <nav aria-label="Categories">
            <ul className={styles.tabs}>
              <li>
                <Link href="/blog" className={styles.tab} aria-current={!category ? "page" : undefined}>
                  All stories
                </Link>
              </li>
              {POST_CATEGORIES.map((c) => (
                <li key={c.value}>
                  <Link href={`/blog?category=${c.slug}`} className={styles.tab} aria-current={category === c.value ? "page" : undefined}>
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <form action="/blog" className={styles.search} role="search" aria-label="Stories">
            {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
            <FaSearch aria-hidden="true" className={styles.searchIcon} />
            <label htmlFor="blog-q" className="sr-only">
              Search stories
            </label>
            <input id="blog-q" type="search" name="q" defaultValue={q} placeholder="Search stories" maxLength={80} />
            <button type="submit" className="tv-btn tv-btn-dark tv-btn-sm">
              Search
            </button>
          </form>
        </div>

        <p className={styles.count} role="status">
          {result.total} {result.total === 1 ? "story" : "stories"}
          {q ? ` for “${q}”` : ""}
          {q && (
            <>
              {" "}
              <Link href={categorySlug ? `/blog?category=${categorySlug}` : "/blog"} className={styles.clear}>
                Clear search
              </Link>
            </>
          )}
        </p>

        {result.items.length > 0 ? (
          <>
            {lead && (
              <div className={styles.lead}>
                <PostCard post={lead} headingLevel={2} layout="feature" imageSizes="(max-width: 860px) 92vw, 680px" />
              </div>
            )}
            {rest.length > 0 && (
              <div className={styles.grid}>
                {rest.map((post) => (
                  <PostCard key={post.id} post={post} headingLevel={2} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className={styles.empty}>
            <h2>No stories found</h2>
            <p>{q ? `Nothing matches “${q}”. Try a destination name or a broader word.` : "There are no stories in this category yet."}</p>
            <Link href="/blog" className="tv-btn tv-btn-primary">
              See all stories
            </Link>
          </div>
        )}
        <Pagination page={result.page} pages={result.pages} basePath="/blog" params={{ category: categorySlug, q }} />
      </div>
    </>
  );
}
