import SortHeader from "./SortHeader";
import styles from "./Admin.module.css";

/**
 * Admin list table. On phones each row turns into a card: cells show their column
 * label (data-label), the `primary` column becomes the card title, `actions` sits at the bottom.
 *
 * columns: [{ key, label, render(row), sortKey?, primary?, actions?, align?: "end", hideLabel? }]
 * sort:    { basePath, params, sort, dir } — enables sortable headers for columns with sortKey
 */
export default function DataTable({ columns, rows, rowKey = (r) => r.id, sort, empty = "Nothing here yet.", caption }) {
  if (!rows.length) {
    return (
      <div className={styles.tableWrap}>
        <p className={styles.emptyState}>{empty}</p>
      </div>
    );
  }
  const cellClass = (c) =>
    [c.primary && styles.cellPrimary, c.actions && styles.cellActions, c.align === "end" && styles.num].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) =>
              c.sortKey && sort ? (
                <SortHeader key={c.key} label={c.label} column={c.sortKey} className={c.align === "end" ? styles.num : undefined} {...sort} />
              ) : (
                <th key={c.key} scope="col" className={c.align === "end" ? styles.num : undefined}>
                  {c.hideLabel ? <span className="sr-only">{c.label}</span> : c.label}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label} className={cellClass(c)}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
