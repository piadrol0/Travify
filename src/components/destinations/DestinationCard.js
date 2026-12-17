import Image from "next/image";
import Link from "next/link";
import { IoLocationOutline, IoTimeOutline } from "react-icons/io5";
import BookButton from "@/components/booking/BookButton";
import { LANDSCAPE_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import styles from "./DestinationCard.module.css";

export default function DestinationCard({ destination, defaultDate, headingLevel = 3, imageSizes, priority = false }) {
  const d = destination;
  const href = `/destinations/${d.slug}`;
  const Heading = `h${headingLevel}`;
  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          src={d.image}
          alt={d.imageAlt || ""}
          fill
          preload={priority}
          sizes={imageSizes || "(max-width: 640px) 88vw, (max-width: 1100px) 46vw, 400px"}
          className={styles.img}
        />
        <span className={styles.tag}>{LANDSCAPE_LABELS[d.landscape]}</span>
      </div>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span className={styles.place}>
            <IoLocationOutline aria-hidden="true" />
            {d.location}, {d.country}
          </span>
          {d.durationDays && (
            <span className={styles.duration}>
              <IoTimeOutline aria-hidden="true" />
              {d.durationDays} {d.durationDays === 1 ? "day" : "days"}
            </span>
          )}
        </p>
        <Heading className={styles.title}>
          <Link href={href} className={styles.link}>
            {d.title}
          </Link>
        </Heading>
        <p className={styles.summary}>{d.summary}</p>
        <div className={styles.footer}>
          <p className={styles.price}>
            {d.priceFrom != null ? (
              <>
                <span>From</span> <strong>{formatPrice(d.priceFrom)}</strong> <span>per person</span>
              </>
            ) : (
              <span>Price on request</span>
            )}
          </p>
          <BookButton
            className={`tv-btn tv-btn-secondary tv-btn-sm ${styles.book}`}
            item={{ kind: "destination", id: d.id, title: d.title, unitPrice: d.priceFrom, image: d.image, defaultDate }}
          >
            Book now<span className="sr-only"> for {d.title}</span>
          </BookButton>
        </div>
      </div>
    </article>
  );
}
