import { notFound } from "next/navigation";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import PostCard from "@/components/blog/PostCard";
import ShareButton from "@/components/blog/ShareButton";
import { getPostBySlug, getRelatedPosts } from "@/lib/data/public";
import { CATEGORY_LABELS, categorySlug } from "@/lib/constants";
import { formatDate, toParagraphs } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";
import styles from "./post.module.css";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Story not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      images: [{ url: post.image, alt: post.imageAlt || post.title }],
    },
  };
}

function readingTime(text) {
  const words = String(text || "").trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  const minutes = readingTime(post.content);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: `${getSiteUrl()}${post.image}`,
    author: { "@type": "Organization", name: post.authorName || "Travify" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        size="lg"
        title={post.title}
        image={post.image}
        imageAlt={post.imageAlt || ""}
        crumbs={[{ href: "/", label: "Home" }, { href: "/blog", label: "Stories" }, { label: CATEGORY_LABELS[post.category] }]}
      >
        <p className={styles.meta}>
          <Link href={`/blog?category=${categorySlug(post.category)}`} className={styles.tag}>
            {CATEGORY_LABELS[post.category]}
          </Link>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span>{minutes} min read</span>
          {post.authorName && <span>By {post.authorName}</span>}
        </p>
      </PageHero>

      <article className={`tv-container ${styles.article}`}>
        <p className={styles.lead}>{post.excerpt}</p>
        <div className={styles.body}>
          {toParagraphs(post.content).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className={styles.footer}>
          <Link href="/blog" className="tv-btn tv-btn-secondary tv-btn-sm">
            All stories
          </Link>
          <ShareButton title={post.title} />
        </div>
        <aside className={styles.cta}>
          <div>
            <h2>Inspired to go?</h2>
            <p>Browse hand-picked trips or tell our team what you have in mind.</p>
          </div>
          <div className={styles.ctaActions}>
            <Link href="/destinations" className="tv-btn tv-btn-white">
              Explore destinations
            </Link>
            <Link href="#contact" className="tv-btn tv-btn-glass">
              Contact our team
            </Link>
          </div>
        </aside>
      </article>

      {related.length > 0 && (
        <section className={`tv-container ${styles.related}`} aria-labelledby="related-posts">
          <div className="tv-section-head">
            <h2 id="related-posts" className="tv-section-title">
              Keep reading
            </h2>
          </div>
          <div className={styles.relatedGrid}>
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
