"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Width of one item plus the gap, and how many whole items fit in the visible part of a horizontal track. */
function measure(track) {
  const first = track.firstElementChild;
  if (!first) return null;
  const style = getComputedStyle(track);
  const gap = parseFloat(style.columnGap) || 0;
  const visible = track.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const step = first.getBoundingClientRect().width + gap;
  return {
    step,
    perPage: Math.max(1, Math.floor((visible + gap) / step)),
    max: track.scrollWidth - track.clientWidth,
  };
}

const EMPTY = { pages: 1, current: 0, atStart: true, atEnd: true };

/**
 * Follows a native scroll-snap track (an element whose children are the slides) in whole pages,
 * so dots and arrow buttons can show and change the position. Swiping and trackpad scrolling stay native.
 */
export function useScrollPages(trackRef) {
  const [state, setState] = useState(EMPTY);

  const sync = useCallback(() => {
    const track = trackRef.current;
    const m = track && measure(track);
    if (!m) return;
    const pages = m.max <= 2 ? 1 : Math.ceil(track.children.length / m.perPage);
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft >= m.max - 2;
    const current = atEnd ? pages - 1 : Math.min(pages - 1, Math.round(track.scrollLeft / (m.perPage * m.step)));
    setState((s) => (s.pages === pages && s.current === current && s.atStart === atStart && s.atEnd === atEnd ? s : { pages, current, atStart, atEnd }));
  }, [trackRef]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    schedule();
    track.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [trackRef, sync]);

  const scrollToPage = useCallback(
    (page) => {
      const track = trackRef.current;
      const m = track && measure(track);
      if (!m) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: Math.max(0, Math.min(m.max, page * m.perPage * m.step)), behavior: reduce ? "auto" : "smooth" });
    },
    [trackRef]
  );

  return { ...state, scrollToPage };
}

/**
 * Pagination dots shared by every slider. The row keeps its height while there is nothing to show
 * (before the track is measured, or when everything fits), so the page never shifts when dots appear.
 */
export function PageDots({ pages, current, onSelect, label, itemLabel = (i, n) => `Page ${i + 1} of ${n}`, className = "" }) {
  const show = pages > 1;
  return (
    <div className={`tv-dots ${className}`} role={show ? "group" : undefined} aria-label={show ? label : undefined} aria-hidden={show ? undefined : "true"}>
      {show &&
        Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            type="button"
            className="tv-dot"
            aria-label={itemLabel(i, pages)}
            aria-current={i === current ? "true" : undefined}
            onClick={() => onSelect(i)}
          />
        ))}
    </div>
  );
}

/** A scroll-snap row with dots underneath, for server components that only supply the slides. */
export function ScrollRow({ as: Tag = "ul", className = "", style, label, dotsLabel, children }) {
  const ref = useRef(null);
  const { pages, current, scrollToPage } = useScrollPages(ref);
  return (
    <>
      <Tag ref={ref} className={className} style={style} aria-label={label}>
        {children}
      </Tag>
      <PageDots pages={pages} current={current} onSelect={scrollToPage} label={dotsLabel} />
    </>
  );
}
