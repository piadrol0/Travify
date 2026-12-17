import { notFound } from "next/navigation";
import Link from "next/link";
import { IoCheckmarkCircle, IoLocationOutline, IoTimeOutline } from "react-icons/io5";
import { LuMountainSnow } from "react-icons/lu";
import PageHero from "@/components/site/PageHero";
import BookingAside from "@/components/booking/BookingAside";
import DestinationCard from "@/components/destinations/DestinationCard";
import styles from "@/components/destinations/Detail.module.css";
import { getDestinationBySlug, getRelatedDestinations } from "@/lib/data/public";
import { LANDSCAPE_LABELS } from "@/lib/constants";
import { toParagraphs } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";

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
  const bookItem = { kind: "destination", id: d.id, title: d.title, unitPrice: d.priceFrom, image: d.image, defaultDate: date };
  const days = d.durationDays ? `${d.durationDays} ${d.durationDays === 1 ? "day" : "days"}` : null;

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
    <div className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        size="lg"
        title={d.title}
        image={d.image}
        imageAlt={d.imageAlt || ""}
        crumbs={[{ href: "/", label: "Home" }, { href: "/destinations", label: "Destinations" }, { label: d.title }]}
      >
        <ul className={styles.heroFacts}>
          <li>
            <IoLocationOutline aria-hidden="true" /> {d.location}, {d.country}
          </li>
          <li>
            <LuMountainSnow aria-hidden="true" /> {LANDSCAPE_LABELS[d.landscape]}
          </li>
          {days && (
            <li>
              <IoTimeOutline aria-hidden="true" /> {days}
            </li>
          )}
        </ul>
      </PageHero>

      <div className={`tv-container ${styles.layout}`}>
        <article>
          <p className={styles.lead}>{d.summary}</p>

          {d.highlights?.length > 0 && (
            <section className={styles.block} aria-labelledby="included-title">
              <h2 id="included-title" className={styles.blockTitle}>
                What&apos;s included
              </h2>
              <ul className={styles.included}>
                {d.highlights.map((h) => (
                  <li key={h}>
                    <IoCheckmarkCircle aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.block} aria-labelledby="about-trip">
            <h2 id="about-trip" className={styles.blockTitle}>
              About this trip
            </h2>
            <div className={styles.prose}>
              {toParagraphs(d.description).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        </article>

        <BookingAside
          title={d.title}
          price={d.priceFrom}
          unit="per person"
          item={bookItem}
          facts={[
            { label: "Destination", value: `${d.location}, ${d.country}` },
            ...(days ? [{ label: "Duration", value: days }] : []),
            { label: "Landscape", value: LANDSCAPE_LABELS[d.landscape] },
            { label: "Group size", value: "1 – 20 guests" },
          ]}
        />
      </div>

      {related.length > 0 && (
        <section className={`tv-container ${styles.related}`} aria-labelledby="related-title">
          <div className="tv-section-head">
            <h2 id="related-title" className="tv-section-title">
              You may also like
            </h2>
            <Link href="/destinations" className="tv-btn tv-btn-secondary tv-btn-sm">
              All destinations
            </Link>
          </div>
          <ul className={styles.relatedGrid}>
            {related.map((r) => (
              <li key={r.id}>
                <DestinationCard destination={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
