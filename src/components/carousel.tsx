"use client";

import { useRef, type ReactNode } from "react";
import { PiCaretLeft, PiCaretRight } from "react-icons/pi";

const button =
  "grid size-12 place-items-center rounded-full border border-field text-xl hover:border-ink hover:bg-foam";

/** A row you can swipe, scroll or step through with the buttons. */
export function Carousel({ label, heading, children }: { label: string; heading: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);

  function step(direction: 1 | -1) {
    const list = row.current;
    if (!list?.firstElementChild) return;
    const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 8;
    const atStart = list.scrollLeft <= 8;
    if (direction === 1 && atEnd) list.scrollTo({ left: 0 });
    else if (direction === -1 && atStart) list.scrollTo({ left: list.scrollWidth });
    else list.scrollBy({ left: direction * (list.firstElementChild.clientWidth + 24) });
  }

  return (
    <div className="@container">
      <div className="wrap flex items-end justify-between gap-6">
        {heading}
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button type="button" className={button} onClick={() => step(-1)} aria-label={`Previous: ${label}`}>
            <PiCaretLeft aria-hidden="true" />
          </button>
          <button type="button" className={button} onClick={() => step(1)} aria-label={`Next: ${label}`}>
            <PiCaretRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={row}
        aria-label={label}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 motion-safe:scroll-smooth xl:scroll-px-[calc((100cqw-76rem)/2+2rem)] xl:px-[calc((100cqw-76rem)/2+2rem)]"
      >
        {children}
      </ul>
    </div>
  );
}
