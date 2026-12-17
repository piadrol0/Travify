import Link from "next/link";
import { IoCheckmarkCircleOutline } from "react-icons/io5";
import BookButton from "./BookButton";
import { formatPrice } from "@/lib/format";
import styles from "./BookingAside.module.css";

const ASSURANCES = ["No payment until your trip is confirmed", "Personal confirmation within 24 hours", "Cancel pending requests online"];

/**
 * Sticky booking card (desktop) plus a fixed booking bar (phones and tablets)
 * for destination and stay pages.
 */
export default function BookingAside({ price, unit, facts = [], item, title }) {
  const priceText = price != null ? formatPrice(price) : null;
  return (
    <>
      <aside className={styles.aside} aria-label={`Book ${title}`}>
        <div className={styles.card}>
          <p className={styles.price}>
            {priceText ? (
              <>
                <span className={styles.from}>From</span>
                <strong>{priceText}</strong>
                <span className={styles.unit}>{unit}</span>
              </>
            ) : (
              <strong>Price on request</strong>
            )}
          </p>
          {facts.length > 0 && (
            <dl className={styles.facts}>
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <BookButton item={item} className="tv-btn tv-btn-primary tv-btn-lg tv-btn-block">
            Request booking
          </BookButton>
          <Link href="/contact?topic=trip" className="tv-btn tv-btn-secondary tv-btn-block">
            Ask a question
          </Link>
          <ul className={styles.assurances}>
            {ASSURANCES.map((a) => (
              <li key={a}>
                <IoCheckmarkCircleOutline aria-hidden="true" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className={styles.bar}>
        <p className={styles.barPrice}>
          {priceText ? (
            <>
              <strong>{priceText}</strong> <span>{unit}</span>
            </>
          ) : (
            <strong>Price on request</strong>
          )}
        </p>
        <BookButton item={item} className="tv-btn tv-btn-primary">
          Book now<span className="sr-only"> {title}</span>
        </BookButton>
      </div>
    </>
  );
}
