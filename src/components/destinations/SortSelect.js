"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { DESTINATION_SORTS } from "@/lib/constants";
import styles from "./DestinationsListing.module.css";

export default function SortSelect({ value }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  return (
    <label className={styles.sort}>
      <span>Sort by</span>
      <select
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          if (e.target.value === "recommended") next.delete("sort");
          else next.set("sort", e.target.value);
          next.delete("page");
          const qs = next.toString();
          startTransition(() => router.push(qs ? `/destinations?${qs}` : "/destinations", { scroll: false }));
        }}
      >
        {DESTINATION_SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}
