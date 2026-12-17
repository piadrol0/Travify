"use client";

import { useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard } from "swiper/modules";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import "swiper/css";
import DestinationCard from "@/components/destinations/DestinationCard";
import styles from "./DestinationCarousel.module.css";

export default function DestinationCarousel({ destinations, total }) {
  const [swiper, setSwiper] = useState(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const sync = (s) => setEdges({ start: s.isBeginning, end: s.isEnd });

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
            <button type="button" className="tv-icon-btn" aria-label="Previous destinations" disabled={edges.start} onClick={() => swiper?.slidePrev()}>
              <IoChevronBack aria-hidden="true" />
            </button>
            <button type="button" className="tv-icon-btn" aria-label="Next destinations" disabled={edges.end} onClick={() => swiper?.slideNext()}>
              <IoChevronForward aria-hidden="true" />
            </button>
          </div>
        </div>

        {destinations.length === 0 ? (
          <p className={styles.empty}>New destinations are being added — check back soon.</p>
        ) : (
          <Swiper
            modules={[Keyboard, A11y]}
            slidesPerView={1.12}
            spaceBetween={16}
            breakpoints={{
              600: { slidesPerView: 2.1, spaceBetween: 20 },
              1000: { slidesPerView: 3, spaceBetween: 24 },
              1280: { slidesPerView: 3, spaceBetween: 28 },
            }}
            keyboard={{ enabled: true, onlyInViewport: true }}
            a11y={{ prevSlideMessage: "Previous destination", nextSlideMessage: "Next destination" }}
            onSwiper={(s) => {
              setSwiper(s);
              sync(s);
            }}
            onSlideChange={sync}
            onResize={sync}
            className={styles.swiper}
          >
            {destinations.map((d, i) => (
              <SwiperSlide key={d.id} className={styles.slide}>
                <DestinationCard destination={d} priority={i < 1} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
}
