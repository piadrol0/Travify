"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Stars from "@/components/ui/Stars";
import styles from "./Testimonials.module.css";

function initials(name) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Testimonials({ testimonials }) {
  if (!testimonials.length) return null;
  return (
    <section className={`tv-section ${styles.section}`} aria-labelledby="quotes-title">
      <div className="tv-container">
        <h2 id="quotes-title" className="sr-only">
          What travellers say
        </h2>
        <Swiper
          modules={[Autoplay, Pagination, Keyboard, A11y]}
          spaceBetween={40}
          autoplay={{ delay: 7000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true }}
          keyboard={{ enabled: true, onlyInViewport: true }}
          a11y={{ prevSlideMessage: "Previous quote", nextSlideMessage: "Next quote" }}
          className={styles.swiper}
        >
          {testimonials.map((t) => (
            <SwiperSlide key={t.id}>
              <figure className={styles.quote}>
                <svg className={styles.mark} viewBox="0 0 48 36" aria-hidden="true">
                  <path d="M0 36V22.2C0 9.6 6.5 2.2 19.4 0l2 4.6C14.5 6.6 11 10.6 10.6 16.6H20V36H0Zm28 0V22.2C28 9.6 34.5 2.2 47.4 0l2 4.6C42.5 6.6 39 10.6 38.6 16.6H48V36H28Z" />
                </svg>
                <blockquote className={styles.text}>
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption className={styles.caption}>
                  <span className={styles.avatar} aria-hidden="true">
                    {t.avatar ? <Image src={t.avatar} alt="" width={52} height={52} className={styles.avatarImg} /> : initials(t.author)}
                  </span>
                  <span className={styles.who}>
                    <strong>{t.author}</strong>
                    {t.role && <span>{t.role}</span>}
                  </span>
                  <span className={styles.rating}>
                    <Stars rating={t.rating} className={styles.stars} />
                    <span>{Number(t.rating).toFixed(1)}</span>
                  </span>
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
