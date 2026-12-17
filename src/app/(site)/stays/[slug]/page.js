import { notFound } from "next/navigation";
import Link from "next/link";
import { IoCheckmarkCircle, IoLocationOutline, IoPeopleOutline } from "react-icons/io5";
import PageHero from "@/components/site/PageHero";
import BookingAside from "@/components/booking/BookingAside";
import StayCard from "@/components/stays/StayCard";
import styles from "@/components/destinations/Detail.module.css";
import { getStayBySlug, getStays } from "@/lib/data/public";
import { toParagraphs } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const st = await getStayBySlug(slug);
  if (!st) return { title: "Stay not found" };
  return {
    title: st.name,
    description: st.description,
    alternates: { canonical: `/stays/${st.slug}` },
    openGraph: { title: st.name, description: st.description, images: [{ url: st.image, alt: st.imageAlt || st.name }] },
  };
}

export default async function StayPage({ params }) {
  const { slug } = await params;
  const st = await getStayBySlug(slug);
  if (!st) notFound();
  const others = (await getStays()).filter((s) => s.id !== st.id).slice(0, 3);
  const bookItem = { kind: "stay", id: st.id, title: st.name, unitPrice: st.pricePerNight, image: st.image };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: st.name,
    description: st.description,
    image: `${getSiteUrl()}${st.image}`,
    address: st.location,
    ...(st.amenities?.length && { amenityFeature: st.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })) }),
    ...(st.pricePerNight != null && { priceRange: `From $${st.pricePerNight} per night` }),
  };

  return (
    <div className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        size="lg"
        title={st.name}
        image={st.image}
        imageAlt={st.imageAlt || ""}
        crumbs={[{ href: "/", label: "Home" }, { href: "/stays", label: "Stays" }, { label: st.name }]}
      >
        <ul className={styles.heroFacts}>
          <li>
            <IoLocationOutline aria-hidden="true" /> {st.location}
          </li>
          {st.maxGuests && (
            <li>
              <IoPeopleOutline aria-hidden="true" /> Up to {st.maxGuests} guests
            </li>
          )}
        </ul>
      </PageHero>

      <div className={`tv-container ${styles.layout}`}>
        <article>
          <p className={styles.lead}>{st.description}</p>

          {st.amenities?.length > 0 && (
            <section className={styles.block} aria-labelledby="amenities-title">
              <h2 id="amenities-title" className={styles.blockTitle}>
                Amenities
              </h2>
              <ul className={styles.included}>
                {st.amenities.map((a) => (
                  <li key={a}>
                    <IoCheckmarkCircle aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {st.details && (
            <section className={styles.block} aria-labelledby="about-stay">
              <h2 id="about-stay" className={styles.blockTitle}>
                About this stay
              </h2>
              <div className={styles.prose}>
                {toParagraphs(st.details).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          )}
        </article>

        <BookingAside
          title={st.name}
          price={st.pricePerNight}
          unit="per night"
          item={bookItem}
          facts={[
            { label: "Location", value: st.location },
            ...(st.maxGuests ? [{ label: "Guests", value: `Up to ${st.maxGuests}` }] : []),
            { label: "Catalogue code", value: `-${st.code}` },
          ]}
        />
      </div>

      {others.length > 0 && (
        <section className={`tv-container ${styles.related}`} aria-labelledby="more-stays">
          <div className="tv-section-head">
            <h2 id="more-stays" className="tv-section-title">
              More stays
            </h2>
            <Link href="/stays" className="tv-btn tv-btn-secondary tv-btn-sm">
              All stays
            </Link>
          </div>
          <ul className={styles.relatedGrid}>
            {others.map((o) => (
              <li key={o.id}>
                <StayCard stay={o} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
