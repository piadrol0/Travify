import Link from "next/link";
import PostCard from "@/components/blog/PostCard";
import styles from "./LatestPosts.module.css";

export default function LatestPosts({ posts }) {
  return (
    <section className="tv-section" aria-labelledby="stories-title">
      <div className="tv-container">
        <div className="tv-section-head">
          <div>
            <h2 id="stories-title" className="tv-section-title">
              Although a picture is worth a thousand words
            </h2>
            <p className="tv-section-lead">Stories, guides and practical tips from our travel team.</p>
          </div>
          <Link href="/blog" className="tv-btn tv-btn-secondary tv-btn-sm">
            Read all stories
          </Link>
        </div>
        {posts.length ? (
          <div className={styles.grid}>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <p className={styles.empty}>New travel stories are on their way.</p>
        )}
      </div>
    </section>
  );
}
