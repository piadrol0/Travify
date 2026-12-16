import Image from "next/image";
import Link from "next/link";
import { BsCalendarDate } from "react-icons/bs";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/format";
import styles from "./PostCard.module.css";

/** Blog card (originally the "Reason" component). */
export default function PostCard({ post, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  return (
    <article className={styles.op1}>
      <div className={styles.pic}>
        <Image src={post.image} alt={post.imageAlt || ""} fill sizes="(max-width: 576px) 90vw, 330px" className={styles.img} />
      </div>
      <div className={styles.between}>
        <span className={styles.traveling}>{CATEGORY_LABELS[post.category] || "Traveling"}</span>
        <span className={styles.date}>
          <BsCalendarDate aria-hidden="true" />
          <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time>
        </span>
      </div>
      <Heading className={styles.caption}>
        <Link href={`/blog/${post.slug}`} className={styles.link}>
          {post.title}
        </Link>
      </Heading>
    </article>
  );
}
