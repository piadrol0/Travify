"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IoChevronBack, IoChevronForward, IoLocationOutline } from "react-icons/io5";
import stayBg from "@/assets/stays-bg.webp";
import BookButton from "@/components/booking/BookButton";
import { PageDots } from "@/components/ui/PageDots";
import { formatPrice } from "@/lib/format";
import styles from "./StayPicks.module.css";

/** "Top stay picks": the original stacked-card deck, now with real stay pages behind it. */
export default function StayPicks({ stays }) {
  const [index, setIndex] = useState(0);
  const count = stays.length;
  const stay = stays[index];
  const go = (delta) => setIndex((i) => (i + delta + count) % count);
  const swipeStart = useRef(null);

  return (
    <section id="stays" className={styles.section} aria-labelledby="stays-title" aria-roledescription="carousel">
      <Image src={stayBg} alt="" fill placeholder="blur" sizes="100vw" className={styles.bg} />
      <div className={`tv-container ${styles.layout}`}>
        <div className={styles.intro}>
          <h2 id="stays-title" className={styles.title}>
            Where comfort meets convenience — our top stay picks for you
          </h2>
          <p className={styles.lead}>Beachfront hotels, overwater villas and surf lodges, each one visited and vetted by our team.</p>
          {count > 1 && (
            <div className={styles.controls}>
              <button type="button" className={styles.control} onClick={() => go(-1)} aria-label="Previous stay">
                <IoChevronBack aria-hidden="true" />
              </button>
              <button type="button" className={styles.control} onClick={() => go(1)} aria-label="Next stay">
                <IoChevronForward aria-hidden="true" />
              </button>
            </div>
          )}
          <Link href="/stays" className={`tv-btn tv-btn-white ${styles.all}`}>
            View all stays
          </Link>
        </div>

        {stay ? (
          <div className={styles.deckWrap}>
            <div
              className={styles.deck}
              tabIndex={count > 1 ? 0 : undefined}
              aria-label="Stay picks. Use the left and right arrow keys to browse."
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") go(1);
                if (e.key === "ArrowLeft") go(-1);
              }}
              onPointerDown={(e) => {
                if (e.pointerType !== "mouse") swipeStart.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (swipeStart.current === null) return;
                const dx = e.clientX - swipeStart.current;
                swipeStart.current = null;
                if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              }}
              onPointerCancel={() => (swipeStart.current = null)}
            >
              <span className={styles.layer2} aria-hidden="true" />
              <span className={styles.layer1} aria-hidden="true" />
              <article key={stay.id} className={styles.card} aria-roledescription="slide" aria-label={`${index + 1} of ${count}: ${stay.name}`}>
                <div className={styles.media}>
                  <Image src={stay.image} alt={stay.imageAlt || stay.name} fill sizes="(max-width: 960px) 92vw, 520px" className={styles.cover} />
                  <span className={styles.code}>-{stay.code}</span>
                </div>
                <div className={styles.body}>
                  <p className={styles.place}>
                    <IoLocationOutline aria-hidden="true" /> {stay.location}
                  </p>
                  <h3 className={styles.name}>{stay.name}</h3>
                  <p className={styles.desc}>{stay.description}</p>
                  <div className={styles.footer}>
                    <p className={styles.price}>
                      {stay.pricePerNight != null ? (
                        <>
                          <strong>{formatPrice(stay.pricePerNight)}</strong> <span>per night</span>
                        </>
                      ) : (
                        <span>Price on request</span>
                      )}
                    </p>
                    <div className={styles.actions}>
                      <Link href={`/stays/${stay.slug}`} className="tv-btn tv-btn-secondary tv-btn-sm">
                        View stay<span className="sr-only"> {stay.name}</span>
                      </Link>
                      <BookButton
                        className="tv-btn tv-btn-primary tv-btn-sm"
                        item={{ kind: "stay", id: stay.id, title: stay.name, unitPrice: stay.pricePerNight, image: stay.image }}
                      >
                        Book this stay<span className="sr-only"> at {stay.name}</span>
                      </BookButton>
                    </div>
                  </div>
                </div>
              </article>
            </div>
            {count > 1 && (
              <PageDots
                pages={count}
                current={index}
                onSelect={setIndex}
                label="Stay picks"
                itemLabel={(i, n) => `Show stay ${i + 1} of ${n}`}
                className={`tv-dots-light ${styles.dots}`}
              />
            )}
          </div>
        ) : (
          <p className={styles.empty}>Our team is curating new stays. Browse destinations in the meantime.</p>
        )}
      </div>
    </section>
  );
}
