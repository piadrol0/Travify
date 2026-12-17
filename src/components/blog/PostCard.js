import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/format";
import styles from "./PostCard.module.css";

/** Story card (the original "Reason" card): image, category, date, title and excerpt. */
export default function PostCard({ post, headingLevel = 3, layout = "default", imageSizes }) {
  const Heading = `h${headingLevel}`;
  return (
    <article className={`${styles.card} ${styles[layout] || ""}`}>
      <div className={styles.media}>
        <Image
          src={post.image}
          alt={post.imageAlt || ""}
          fill
          sizes={imageSizes || "(max-width: 640px) 90vw, (max-width: 1100px) 46vw, 400px"}
          className={styles.img}
        />
      </div>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span className={styles.tag}>{CATEGORY_LABELS[post.category] || "Traveling"}</span>
          <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time>
        </p>
        <Heading className={styles.title}>
          <Link href={`/blog/${post.slug}`} className={styles.link}>
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
      </div>
    </article>
  );
}
