import Hero from "@/components/home/Hero";
import TravelSearchBar from "@/components/home/TravelSearchBar";
import DestinationCarousel from "@/components/home/DestinationCarousel";
import Adventures from "@/components/home/Adventures";
import StayPicks from "@/components/home/StayPicks";
import LatestPosts from "@/components/home/LatestPosts";
import Testimonials from "@/components/home/Testimonials";
import { getFeaturedDestinations, getLatestPosts, getStays, getTestimonials } from "@/lib/data/public";
import { SITE_DESCRIPTION, getSiteUrl } from "@/lib/site";
import styles from "./home.module.css";

export const metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [destinations, stays, posts, testimonials] = await Promise.all([
    getFeaturedDestinations(8),
    getStays(),
    getLatestPosts(3),
    getTestimonials(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Travify",
    url: getSiteUrl(),
    description: SITE_DESCRIPTION,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero />
      <TravelSearchBar />
      <section aria-labelledby="recommended-title" className={styles.recommended}>
        <h2 id="recommended-title" className={styles.sectionTitle}>
          Recommended Destination
        </h2>
        <DestinationCarousel destinations={destinations} />
      </section>
      <Adventures />
      <StayPicks stays={stays} />
      <LatestPosts posts={posts} />
      <Testimonials testimonials={testimonials} />
    </>
  );
}
