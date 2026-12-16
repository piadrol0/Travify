import Link from "next/link";
import styles from "./Admin.module.css";

/**
 * GET form for searching and filtering admin lists (works without JavaScript).
 * filters: [{ name, label, value, options: [{ value, label }] }]
 */
export default function ListToolbar({ basePath, search, searchPlaceholder = "Search…", filters = [], sort, dir }) {
  const hasValues = Boolean(search) || filters.some((f) => f.value);
  return (
    <form action={basePath} method="get" className={styles.toolbar} role="search">
      <label className={styles.toolField}>
        Search
        <input type="search" name="q" defaultValue={search} placeholder={searchPlaceholder} maxLength={100} />
      </label>
      {filters.map((f) => (
        <label key={f.name} className={styles.toolField}>
          {f.label}
          <select name={f.name} defaultValue={f.value || ""}>
            <option value="">All</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      {sort && <input type="hidden" name="sort" value={sort} />}
      {dir && <input type="hidden" name="dir" value={dir} />}
      <div className={styles.toolbarActions}>
        <button type="submit" className={`tv-btn tv-btn-dark ${styles.btnSm}`}>
          Apply
        </button>
        {hasValues && (
          <Link href={basePath} className={`tv-btn tv-btn-outline ${styles.btnSm}`}>
            Reset
          </Link>
        )}
      </div>
    </form>
  );
}
