"use client";

import { useRef } from "react";
import Link from "next/link";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import DestinationCard from "@/components/destinations/DestinationCard";
import { PageDots, useScrollPages } from "@/components/ui/PageDots";
import styles from "./DestinationCarousel.module.css";

/**
 * A native scroll-snap carousel: swipe and trackpad scrolling come from the browser, the arrows and dots move
 * by whole pages of cards, and Tab moves through the cards (the browser scrolls each one into view).
 */
export default function DestinationCarousel({ destinations, total }) {
  const trackRef = useRef(null);
  const { pages, current, atStart, atEnd, scrollToPage } = useScrollPages(trackRef);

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
                <button type="button" className="tv-icon-btn" aria-label="Previous destinations" disabled={atStart} onClick={() => scrollToPage(current - 1)}>
                  <IoChevronBack aria-hidden="true" />
                </button>
                <button type="button" className="tv-icon-btn" aria-label="Next destinations" disabled={atEnd} onClick={() => scrollToPage(current + 1)}>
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
        {destinations.length > 1 && (
          <PageDots pages={pages} current={current} onSelect={scrollToPage} label="Recommended destinations pages" className={styles.dots} />
        )}
      </div>
    </section>
  );
}
