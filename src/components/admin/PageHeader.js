import Link from "next/link";
import styles from "./Admin.module.css";

export default function PageHeader({ title, subtitle, crumbs = [], actions }) {
  return (
    <div className={styles.pageHeader}>
      <div>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb">
            <p className={styles.crumbs}>
              {crumbs.map((c, i) => (
                <span key={c.label}>
                  {i > 0 && " / "}
                  {c.href ? <Link href={c.href}>{c.label}</Link> : c.label}
                </span>
              ))}
            </p>
          </nav>
        )}
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {actions && <div className={styles.headerActions}>{actions}</div>}
    </div>
  );
}
