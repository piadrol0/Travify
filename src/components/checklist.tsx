"use client";

import { useSyncExternalStore } from "react";
import type { Checklist as List } from "@/content/resources";

const CHANGED = "travify-checklist";

const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED, notify);
  };
};

/** A checklist that remembers its ticks in this browser. */
export function Checklist({ list }: { list: List }) {
  const key = `travify-list-${list.slug}`;
  const saved = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? "[]",
    () => "[]",
  );
  const done: string[] = JSON.parse(saved);
  const total = list.groups.reduce((sum, group) => sum + group.items.length, 0);

  const save = (items: string[]) => {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event(CHANGED));
  };

  return (
    <div>
      <div className="no-print flex flex-wrap items-center gap-3">
        <p role="status" className="mr-auto text-lg font-semibold">
          {done.length} of {total} done
        </p>
        <button type="button" className="btn btn-quiet" onClick={() => save([])} disabled={done.length === 0}>
          Clear ticks
        </button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <div className="mt-8 gap-12 sm:columns-2">
        {list.groups.map((group) => (
          <fieldset key={group.title} className="mb-10 break-inside-avoid">
            <legend className="font-display text-2xl font-semibold">{group.title}</legend>
            {group.items.map((item) => (
              <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-line py-2">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-lagoon"
                  checked={done.includes(item)}
                  onChange={(event) =>
                    save(event.target.checked ? [...done, item] : done.filter((other) => other !== item))
                  }
                />
                {item}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
