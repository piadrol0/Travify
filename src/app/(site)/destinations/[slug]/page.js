import { notFound } from "next/navigation";
import Link from "next/link";
import { BsCalendar2Date } from "react-icons/bs";
import { IoLocationSharp, IoTimeOutline } from "react-icons/io5";
import { LuAtom } from "react-icons/lu";
import PageHero from "@/components/site/PageHero";
import BookButton from "@/components/booking/BookButton";
import DestinationCard from "@/components/destinations/DestinationCard";
import { getDestinationBySlug, getRelatedDestinations } from "@/lib/data/public";
import { LANDSCAPE_LABELS } from "@/lib/constants";
import { formatPrice, toParagraphs } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";
import styles from "./destination.module.css";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const d = await getDestinationBySlug(slug);
  if (!d) return { title: "Destination not found" };
  return {
    title: d.title,
    description: d.summary,
    alternates: { canonical: `/destinations/${d.slug}` },
    openGraph: { title: d.title, description: d.summary, images: [{ url: d.image, alt: d.imageAlt || d.title }] },
  };
}

export default async function DestinationPage({ params, searchParams }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const d = await getDestinationBySlug(slug);
  if (!d) notFound();
  const related = await getRelatedDestinations(d);
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  const bookItem = { kind: "destination", id: d.id, title: d.title, unitPrice: d.priceFrom, defaultDate: date };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: d.title,
    description: d.summary,
    image: `${getSiteUrl()}${d.image}`,
    touristType: LANDSCAPE_LABELS[d.landscape],
    ...(d.priceFrom != null && {
      offers: { "@type": "Offer", price: d.priceFrom, priceCurrency: "USD", url: `${getSiteUrl()}/destinations/${d.slug}` },
    }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        title={d.title}
        subtitle={`${d.location}, ${d.country}`}
        image={d.image}
        imageAlt={d.imageAlt || ""}
        crumbs={[{ href: "/", label: "Home" }, { href: "/destinations", label: "Destinations" }, { label: d.title }]}
      />
      <div className={styles.layout}>
        <article className={styles.main}>
          <p className={styles.lead}>{d.summary}</p>
          <ul className={styles.facts}>
            <li>
              <IoLocationSharp aria-hidden="true" />
              <span>
                <small>Location</small>
                {d.location}, {d.country}
              </span>
            </li>
            <li>
              <LuAtom aria-hidden="true" />
              <span>
                <small>Landscape</small>
                {LANDSCAPE_LABELS[d.landscape]}
              </span>
            </li>
            {d.durationDays && (
              <li>
                <IoTimeOutline aria-hidden="true" />
                <span>
                  <small>Duration</small>
                  {d.durationDays} day{d.durationDays > 1 ? "s" : ""}
                </span>
              </li>
            )}
          </ul>
          <div className={styles.body}>
            {toParagraphs(d.description).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </article>

        <aside className={styles.aside} aria-label="Booking">
          <div className={styles.bookCard}>
            {d.priceFrom != null ? (
              <p className={styles.price}>
                <small>From</small>
                <strong>{formatPrice(d.priceFrom)}</strong>
                <span>per person</span>
              </p>
            ) : (
              <p className={styles.price}>
                <strong>Price on request</strong>
              </p>
            )}
            <p className={styles.note}>
              <BsCalendar2Date aria-hidden="true" /> Choose your date — we confirm availability within 24 hours.
            </p>
            <BookButton item={bookItem} className={`tv-btn tv-btn-primary ${styles.bookBtn}`}>
              Book Now
            </BookButton>
            <Link href="/#contact" className={`tv-btn tv-btn-outline ${styles.bookBtn}`}>
              Ask a question
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <h2 id="related-title">You may also like</h2>
          <ul>
            {related.map((r) => (
              <li key={r.id}>
                <DestinationCard destination={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
