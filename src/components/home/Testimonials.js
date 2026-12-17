"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MdPause, MdPlayArrow } from "react-icons/md";
import Stars from "@/components/ui/Stars";
import styles from "./Testimonials.module.css";

const DELAY = 7000;

function initials(name) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Testimonials({ testimonials }) {
  const count = testimonials.length;
  const [index, setIndex] = useState(0);
  // Rotation is opt-out: it stops for people who prefer reduced motion and can be paused at any time.
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const swipeStart = useRef(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (query.matches) setPlaying(false);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Never move a quote while someone is pointing at it or reading it with the keyboard or a screen reader.
  const rotating = playing && !hovered && !focused && count > 1;
  useEffect(() => {
    if (!rotating) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % count);
    }, DELAY);
    return () => clearInterval(timer);
  }, [rotating, count, index]);

  if (!count) return null;

  const go = (step) => setIndex((i) => (i + step + count) % count);

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") go(1);
    else if (event.key === "ArrowLeft") go(-1);
  };

  const onPointerDown = (event) => {
    if (event.pointerType !== "mouse") swipeStart.current = event.clientX;
  };
  const onPointerUp = (event) => {
    if (swipeStart.current === null) return;
    const dx = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  return (
    <section className={`tv-section ${styles.section}`} aria-labelledby="quotes-title" aria-roledescription="carousel">
      <div
        className="tv-container"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        onKeyDown={onKeyDown}
      >
        <h2 id="quotes-title" className="sr-only">
          What travellers say
        </h2>
        <div
          className={styles.stage}
          aria-live={rotating ? "off" : "polite"}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeStart.current = null)}
        >
          {testimonials.map((t, i) => {
            const active = i === index;
            return (
              <figure
                key={t.id}
                className={`${styles.quote} ${active ? styles.active : ""}`}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={!active}
                inert={!active}
              >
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
            );
          })}
        </div>

        {count > 1 && (
          <div className={styles.controls}>
            <div className={styles.dots}>
              {testimonials.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  className={styles.dot}
                  aria-label={`Show quote ${i + 1} of ${count}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause quote rotation" : "Play quote rotation"}
            >
              {playing ? <MdPause aria-hidden="true" /> : <MdPlayArrow aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
