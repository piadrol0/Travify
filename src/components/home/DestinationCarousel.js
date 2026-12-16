"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import DestinationCard from "@/components/destinations/DestinationCard";
import styles from "./DestinationCarousel.module.css";

export default function DestinationCarousel({ destinations }) {
  if (!destinations.length) {
    return <p className={styles.empty}>New destinations are coming soon.</p>;
  }
  return (
    <Swiper
      modules={[Pagination, Keyboard, A11y]}
      slidesPerView={1.08}
      spaceBetween={12}
      breakpoints={{
        640: { slidesPerView: 2, spaceBetween: 20 },
        1024: { slidesPerView: 2.5, spaceBetween: 20 },
        1200: { slidesPerView: 3.25, spaceBetween: 20 },
      }}
      keyboard={{ enabled: true, onlyInViewport: true }}
      pagination={{ clickable: true, dynamicBullets: true }}
      a11y={{ prevSlideMessage: "Previous destination", nextSlideMessage: "Next destination" }}
      className={styles.swiper}
    >
      {destinations.map((d) => (
        <SwiperSlide key={d.id} className={styles.slide}>
          <DestinationCard destination={d} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
