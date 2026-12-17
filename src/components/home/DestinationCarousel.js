"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import DestinationCard from "@/components/destinations/DestinationCard";
import styles from "./DestinationCarousel.module.css";

/**
 * A native scroll-snap carousel: swipe and trackpad scrolling come from the browser, the buttons page by whole cards,
 * and Tab moves through the cards (the browser scrolls each one into view).
 */
export default function DestinationCarousel({ destinations, total }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setEdges({ start: track.scrollLeft <= 2, end: track.scrollLeft >= max - 2 });
  }, []);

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
  }, [sync]);

  const page = (direction) => {
    const track = trackRef.current;
    const first = track?.firstElementChild;
    if (!first) return;
    const style = getComputedStyle(track);
    const gap = parseFloat(style.columnGap) || 0;
    const visible = track.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const step = first.getBoundingClientRect().width + gap;
    const perPage = Math.max(1, Math.floor((visible + gap) / step));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * perPage * step, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className={`tv-section ${styles.section}`} aria-labelledby="recommended-title">
      <div className="tv-container">
        <div className="tv-section-head">
          <div>
            <h2 id="recommended-title" className="tv-section-title">
              Recommended destinations
            </h2>
            <p className="tv-section-lead">Our team&apos;s favourite trips right now — each one planned with local partners we know personally.</p>
          </div>
          <div className={styles.controls}>
            <Link href="/destinations" className="tv-btn tv-btn-secondary tv-btn-sm">
              View all{total ? ` ${total}` : ""}
            </Link>
            {destinations.length > 1 && (
              <>
                <button type="button" className="tv-icon-btn" aria-label="Previous destinations" disabled={edges.start} onClick={() => page(-1)}>
                  <IoChevronBack aria-hidden="true" />
                </button>
                <button type="button" className="tv-icon-btn" aria-label="Next destinations" disabled={edges.end} onClick={() => page(1)}>
                  <IoChevronForward aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>

        {destinations.length === 0 ? (
          <p className={styles.empty}>New destinations are being added — check back soon.</p>
        ) : (
          <ul ref={trackRef} className={styles.track} aria-label="Recommended destinations">
            {destinations.map((d, i) => (
              <li key={d.id} className={styles.slide}>
                <DestinationCard destination={d} priority={i < 1} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
