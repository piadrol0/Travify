"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import styles from "./DestinationsListing.module.css";

/**
 * A select that rewrites one query parameter of the destinations listing (sort, country…)
 * and goes back to the first page. `fallback` is the value that removes the parameter.
 */
export default function ListingSelect({ name, label, value, fallback, options }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  return (
    <label className={styles.sort}>
      <span>{label}</span>
      <select
        name={name}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          if (e.target.value === fallback) next.delete(name);
          else next.set(name, e.target.value);
          next.delete("page");
          const qs = next.toString();
          startTransition(() => router.push(qs ? `/destinations?${qs}` : "/destinations", { scroll: false }));
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
