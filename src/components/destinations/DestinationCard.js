import Image from "next/image";
import Link from "next/link";
import { FaArrowRightLong } from "react-icons/fa6";
import { IoLocationSharp } from "react-icons/io5";
import BookButton from "@/components/booking/BookButton";
import { formatPrice } from "@/lib/format";
import styles from "./DestinationCard.module.css";

export default function DestinationCard({ destination, defaultDate, headingLevel = 3, imageSizes }) {
  const d = destination;
  const href = `/destinations/${d.slug}`;
  const Heading = `h${headingLevel}`;
  return (
    <article className={styles.card}>
      <Link href={href} className={styles.pic} tabIndex={-1} aria-hidden="true">
        <Image
          src={d.image}
          alt=""
          fill
          sizes={imageSizes || "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 340px"}
          className={styles.img}
        />
      </Link>
      <p className={styles.meta}>
        <span className={styles.location}>
          <IoLocationSharp aria-hidden="true" />
          {d.location}, {d.country}
        </span>
        {d.priceFrom != null && <span className={styles.price}>from {formatPrice(d.priceFrom)}</span>}
      </p>
      <Heading className={styles.title}>
        <Link href={href}>{d.title}</Link>
      </Heading>
      <p className={styles.summary}>{d.summary}</p>
      <hr className={styles.rule} />
      <div className={styles.footer}>
        <BookButton
          className={styles.book}
          item={{ kind: "destination", id: d.id, title: d.title, unitPrice: d.priceFrom, defaultDate }}
        >
          Booking Now<span className="sr-only"> for {d.title}</span>
        </BookButton>
        <Link href={href} className={styles.more} aria-label={`View details for ${d.title}`}>
          <FaArrowRightLong aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
