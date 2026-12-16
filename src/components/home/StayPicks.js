"use client";

import { useState } from "react";
import Image from "next/image";
import { FaArrowRightLong } from "react-icons/fa6";
import { IoChevronBack, IoChevronForward, IoLocationSharp } from "react-icons/io5";
import stayBg from "@/assets/stays-bg.webp";
import BookButton from "@/components/booking/BookButton";
import { formatPrice } from "@/lib/format";
import styles from "./StayPicks.module.css";

export default function StayPicks({ stays }) {
  const [index, setIndex] = useState(0);
  const count = stays.length;
  const stay = stays[index];

  const go = (delta) => setIndex((i) => (i + delta + count) % count);

  return (
    <section id="stays" className={styles.tweet} aria-labelledby="stays-title" aria-roledescription="carousel">
      <Image src={stayBg} alt="" fill placeholder="blur" sizes="100vw" className={styles.bg} />
      <h2 id="stays-title" className={styles.h2}>
        Where Comfort Meets Convenience - Our Top Stay Picks for You
      </h2>

      {stay ? (
        <>
          <div
            className={styles.deck}
            tabIndex={count > 1 ? 0 : undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
          >
            <article
              key={stay.id}
              className={styles.white}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}: ${stay.name}`}
            >
              <div className={styles.leftt}>
                <Image src={stay.image} alt={stay.imageAlt || stay.name} fill sizes="200px" className={styles.cover} />
              </div>
              <div className={styles.rightt}>
                <p className={styles.first}>
                  -{stay.code}
                  <span className={styles.imageMob}>
                    <Image src={stay.image} alt="" fill sizes="56px" className={styles.cover} />
                  </span>
                </p>
                <p className={styles.sec}>
                  <span className={styles.bold}>{stay.name} -</span> {stay.description}
                </p>
                <p className={styles.meta}>
                  <IoLocationSharp aria-hidden="true" /> {stay.location}
                  {stay.pricePerNight != null && <strong> · from {formatPrice(stay.pricePerNight)}/night</strong>}
                </p>
                <BookButton
                  className={`tv-link-arrow ${styles.book}`}
                  item={{ kind: "stay", id: stay.id, title: stay.name, unitPrice: stay.pricePerNight }}
                  aria-label={`Book ${stay.name}`}
                >
                  Book this stay <FaArrowRightLong aria-hidden="true" />
                </BookButton>
              </div>
            </article>
            <div className={styles.white1} aria-hidden="true" />
            <div className={styles.white2} aria-hidden="true" />
          </div>

          {count > 1 && (
            <div className={styles.controls}>
              <button type="button" className={styles.control} onClick={() => go(-1)} aria-label="Previous stay">
                <IoChevronBack aria-hidden="true" />
              </button>
              <span className={styles.counter} aria-live="polite">
                {index + 1} / {count}
              </span>
              <button type="button" className={styles.control} onClick={() => go(1)} aria-label="Next stay">
                <IoChevronForward aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      ) : (
        <p className={styles.empty}>Our team is curating new stays — check back soon.</p>
      )}
    </section>
  );
}
