import Image from "next/image";
import Link from "next/link";
import { IoLocationOutline, IoPeopleOutline } from "react-icons/io5";
import BookButton from "@/components/booking/BookButton";
import { formatPrice } from "@/lib/format";
import styles from "@/components/destinations/DestinationCard.module.css";
import own from "./StayCard.module.css";

/** Accommodation card, visually matched to DestinationCard. */
export default function StayCard({ stay, headingLevel = 3, imageSizes }) {
  const st = stay;
  const href = `/stays/${st.slug}`;
  const Heading = `h${headingLevel}`;
  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          src={st.image}
          alt={st.imageAlt || ""}
          fill
          sizes={imageSizes || "(max-width: 640px) 88vw, (max-width: 1100px) 46vw, 400px"}
          className={styles.img}
        />
        <span className={styles.tag}>-{st.code}</span>
      </div>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span className={styles.place}>
            <IoLocationOutline aria-hidden="true" />
            {st.location}
          </span>
          {st.maxGuests && (
            <span className={styles.duration}>
              <IoPeopleOutline aria-hidden="true" />
              Up to {st.maxGuests}
            </span>
          )}
        </p>
        <Heading className={styles.title}>
          <Link href={href} className={styles.link}>
            {st.name}
          </Link>
        </Heading>
        <p className={styles.summary}>{st.description}</p>
        {st.amenities?.length > 0 && (
          <ul className={own.amenities} aria-label="Highlights">
            {st.amenities.slice(0, 3).map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        )}
        <div className={styles.footer}>
          <p className={styles.price}>
            {st.pricePerNight != null ? (
              <>
                <span>From</span> <strong>{formatPrice(st.pricePerNight)}</strong> <span>per night</span>
              </>
            ) : (
              <span>Price on request</span>
            )}
          </p>
          <BookButton
            className={`tv-btn tv-btn-secondary tv-btn-sm ${styles.book}`}
            item={{ kind: "stay", id: st.id, title: st.name, unitPrice: st.pricePerNight, image: st.image }}
          >
            Book now<span className="sr-only"> at {st.name}</span>
          </BookButton>
        </div>
      </div>
    </article>
  );
}
