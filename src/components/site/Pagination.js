import Link from "next/link";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import styles from "./Pagination.module.css";

/** Link-based pagination that preserves the other query parameters. */
export default function Pagination({ page, pages, basePath, params = {} }) {
  if (pages <= 1) return null;
  const href = (p) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const numbers = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(pages, page + 2); p++) numbers.push(p);

  return (
    <nav className={styles.nav} aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className={styles.item} aria-label="Previous page" rel="prev">
          <IoChevronBack aria-hidden="true" />
        </Link>
      ) : (
        <span className={`${styles.item} ${styles.disabled}`} aria-hidden="true">
          <IoChevronBack />
        </span>
      )}
      {numbers.map((p) =>
        p === page ? (
          <span key={p} className={`${styles.item} ${styles.current}`} aria-current="page">
            {p}
          </span>
        ) : (
          <Link key={p} href={href(p)} className={styles.item} aria-label={`Page ${p}`}>
            {p}
          </Link>
        )
      )}
      {page < pages ? (
        <Link href={href(page + 1)} className={styles.item} aria-label="Next page" rel="next">
          <IoChevronForward aria-hidden="true" />
        </Link>
      ) : (
        <span className={`${styles.item} ${styles.disabled}`} aria-hidden="true">
          <IoChevronForward />
        </span>
      )}
    </nav>
  );
}
