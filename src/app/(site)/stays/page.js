import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import StayCard from "@/components/stays/StayCard";
import styles from "@/components/destinations/DestinationsListing.module.css";
import { getStays } from "@/lib/data/public";

export const metadata = {
  title: "Stays",
  description: "Beachfront hotels, overwater villas and surf lodges hand-picked by the Travify team. See amenities and prices, then request your dates.",
  alternates: { canonical: "/stays" },
};

export default async function StaysPage() {
  const stays = await getStays();
  return (
    <>
      <PageHero
        title="Stays we love"
        subtitle="Every hotel, villa and lodge here has been visited by our team. Request your dates and we confirm availability personally."
        crumbs={[{ href: "/", label: "Home" }, { label: "Stays" }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <div className={styles.toolbar}>
          <p className={styles.count} role="status">
            {stays.length} {stays.length === 1 ? "stay" : "stays"}
          </p>
          <Link href="/destinations" className="tv-btn tv-btn-secondary tv-btn-sm">
            Looking for a full trip? See destinations
          </Link>
        </div>
        {stays.length > 0 ? (
          <ul className={styles.grid}>
            {stays.map((st) => (
              <li key={st.id}>
                <StayCard stay={st} headingLevel={2} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h2>New stays are on the way</h2>
            <p>Our team is visiting new hotels and villas. In the meantime, browse our destinations or ask us for a recommendation.</p>
            <div className={styles.emptyActions}>
              <Link href="/destinations" className="tv-btn tv-btn-primary">
                Browse destinations
              </Link>
              <Link href="/contact" className="tv-btn tv-btn-secondary">
                Ask our team
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
