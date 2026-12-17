"use client";

import { useCallback, useSyncExternalStore } from "react";
import styles from "./Content.module.css";

const CHANGED = "travify-checklist";

function subscribe(notify) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED, notify);
  };
}

function readTicks(raw) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** A checklist that remembers its ticks in this browser (localStorage); nothing is sent to the server. */
export default function Checklist({ list }) {
  const key = `travify-list-${list.slug}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? "[]",
    () => "[]"
  );
  const done = readTicks(raw);
  const total = list.groups.reduce((n, g) => n + g.items.length, 0);
  const ticked = list.groups.flatMap((g) => g.items).filter((item) => done.includes(item)).length;

  const save = useCallback(
    (items) => {
      localStorage.setItem(key, JSON.stringify(items));
      window.dispatchEvent(new Event(CHANGED));
    },
    [key]
  );

  return (
    <div className="tv-print-sheet">
      <h2 className={`tv-print-only ${styles.printTitle}`}>{list.title}</h2>
      <div className={`${styles.checkBar} tv-no-print`}>
        <p className={styles.checkProgress} role="status">
          {ticked} of {total} done
        </p>
        <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={() => save([])} disabled={ticked === 0}>
          Clear ticks
        </button>
        <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <div className={styles.groups}>
        {list.groups.map((g) => (
          <fieldset key={g.title} className={styles.group}>
            <legend>{g.title}</legend>
            {g.items.map((item) => (
              <label key={item} className={styles.item}>
                <input
                  type="checkbox"
                  checked={done.includes(item)}
                  onChange={(e) => save(e.target.checked ? [...done, item] : done.filter((x) => x !== item))}
                />
                <span>{item}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
