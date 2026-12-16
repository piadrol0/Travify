import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { BsCalendarDate } from "react-icons/bs";
import { FaArrowLeftLong } from "react-icons/fa6";
import PageHero from "@/components/site/PageHero";
import PostCard from "@/components/blog/PostCard";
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

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);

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
        title={post.title}
        crumbs={[{ href: "/", label: "Home" }, { href: "/blog", label: "Blog" }, { label: CATEGORY_LABELS[post.category] }]}
      >
        <p className={styles.meta}>
          <Link href={`/blog?category=${categorySlug(post.category)}`} className={styles.tag}>
            {CATEGORY_LABELS[post.category]}
          </Link>
          <span>
            <BsCalendarDate aria-hidden="true" /> <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          </span>
          {post.authorName && <span>By {post.authorName}</span>}
        </p>
      </PageHero>
      <article className={styles.article}>
        <div className={styles.cover}>
          <Image src={post.image} alt={post.imageAlt || ""} fill sizes="(max-width: 860px) 100vw, 820px" className={styles.coverImg} />
        </div>
        <p className={styles.lead}>{post.excerpt}</p>
        <div className={styles.body}>
          {toParagraphs(post.content).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Link href="/blog" className="tv-link-arrow">
          <FaArrowLeftLong aria-hidden="true" /> Back to all stories
        </Link>
      </article>
      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-posts">
          <h2 id="related-posts">Keep reading</h2>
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
