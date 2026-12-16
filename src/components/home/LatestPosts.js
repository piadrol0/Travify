import Link from "next/link";
import { FaArrowRightLong } from "react-icons/fa6";
import PostCard from "@/components/blog/PostCard";
import styles from "./LatestPosts.module.css";

export default function LatestPosts({ posts }) {
  return (
    <section aria-labelledby="stories-title">
      <div className={styles.textt}>
        <h2 id="stories-title" className={styles.heading}>
          Although A Picture Is Worth A Thousand Words
        </h2>
      </div>
      {posts.length ? (
        <div className={styles.three}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>New travel stories are on their way.</p>
      )}
      <div className={styles.more}>
        <Link href="/blog" className="tv-link-arrow">
          Read all travel stories <FaArrowRightLong aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
