"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard, Pagination } from "swiper/modules";
import { FaQuoteLeft } from "react-icons/fa";
import "swiper/css";
import "swiper/css/pagination";
import Stars from "@/components/ui/Stars";
import styles from "./Testimonials.module.css";

export default function Testimonials({ testimonials }) {
  if (!testimonials.length) return null;
  return (
    <section aria-label="What travellers say" className={styles.section}>
      <Swiper
        modules={[Autoplay, Pagination, Keyboard, A11y]}
        spaceBetween={30}
        centeredSlides
        autoplay={{ delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        pagination={{ clickable: true }}
        keyboard={{ enabled: true, onlyInViewport: true }}
        a11y={{ prevSlideMessage: "Previous quote", nextSlideMessage: "Next quote" }}
        className={styles.swiper}
      >
        {testimonials.map((t) => (
          <SwiperSlide key={t.id}>
            <figure className={styles.quote}>
              <div className={styles.circles} aria-hidden="true">
                <div className={styles.c1}>
                  <FaQuoteLeft />
                </div>
                <div className={styles.c2}>
                  {t.avatar && <Image src={t.avatar} alt="" width={50} height={50} className={styles.avatar} />}
                </div>
              </div>
              <blockquote className={styles.text}>
                <p>{t.quote}</p>
              </blockquote>
              <figcaption className={styles.stars}>
                <span className={styles.s1}>
                  <Stars rating={t.rating} className={styles.starRow} />
                  <span className={styles.score}>{Number(t.rating).toFixed(1)}</span>
                </span>
                <span className={styles.author}>
                  {t.author}
                  {t.role ? `, ${t.role}` : ""}
                </span>
              </figcaption>
            </figure>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
