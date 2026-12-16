import Link from "next/link";
import styles from "@/components/admin/Admin.module.css";

export default function AdminNotFound() {
  return (
    <div className={styles.card} style={{ textAlign: "center", padding: 48 }}>
      <h1 className={styles.title}>Not found</h1>
      <p className={styles.subtitle}>This record doesn&apos;t exist or has been deleted.</p>
      <Link href="/admin" className="tv-btn tv-btn-primary" style={{ marginTop: 16 }}>
        Back to dashboard
      </Link>
    </div>
  );
}
