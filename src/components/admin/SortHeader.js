import Link from "next/link";
import { MdArrowDownward, MdArrowUpward } from "react-icons/md";
import { qs } from "@/lib/admin-query";
import styles from "./Admin.module.css";

/** Sortable column header. `params` are the current list params (q, filters…). */
export default function SortHeader({ label, column, basePath, params, sort, dir, className }) {
  const active = sort === column;
  const nextDir = active && dir === "asc" ? "desc" : "asc";
  const href = `${basePath}${qs({ ...params, sort: column, dir: nextDir, page: "" })}`;
  return (
    <th scope="col" className={className} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}>
      <Link href={href} className={`${styles.sortLink} ${active ? styles.sortActive : ""}`}>
        {label}
        {active && (dir === "asc" ? <MdArrowUpward aria-hidden="true" /> : <MdArrowDownward aria-hidden="true" />)}
      </Link>
    </th>
  );
}
