import { STATUS_LABELS } from "@/lib/constants";
import styles from "./StatusBadge.module.css";

export default function StatusBadge({ status, label }) {
  return <span className={`${styles.badge} ${styles[status?.toLowerCase()] || ""}`}>{label || STATUS_LABELS[status] || status}</span>;
}
