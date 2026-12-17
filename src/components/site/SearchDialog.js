"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaSearch } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import SearchBox from "./SearchBox";
import { LANDSCAPES } from "@/lib/constants";
import styles from "./HeaderMenus.module.css";

/** Search opened from the header icon on tablets and phones. */
export default function SearchDialog({ buttonClassName = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button type="button" className={buttonClassName} aria-label="Search" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <FaSearch aria-hidden="true" style={{ fontSize: "0.82em" }} />
      </button>
      <dialog
        ref={ref}
        className={styles.searchSheet}
        aria-label="Search Travify"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) setOpen(false);
        }}
      >
        {open && (
          <div className={styles.searchSheetInner}>
            <div className={styles.sheetTop}>
              <p className={styles.sheetTitle}>Search</p>
              <button type="button" className={styles.sheetClose} aria-label="Close search" onClick={() => setOpen(false)}>
                <IoClose aria-hidden="true" />
              </button>
            </div>
            <SearchBox tone="light" size="lg" autoFocus onNavigate={() => setOpen(false)} />
            <p className={styles.sheetLabel}>Browse by landscape</p>
            <ul className={styles.chips}>
              {LANDSCAPES.map((l) => (
                <li key={l.value}>
                  <Link href={`/destinations?landscape=${l.value.toLowerCase()}`} onClick={() => setOpen(false)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </>
  );
}
