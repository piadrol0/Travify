import Hero from "@/components/home/Hero";
import DestinationCarousel from "@/components/home/DestinationCarousel";
import LandscapeBrowse from "@/components/home/LandscapeBrowse";
import Adventures from "@/components/home/Adventures";
import StayPicks from "@/components/home/StayPicks";
import LatestPosts from "@/components/home/LatestPosts";
import Testimonials from "@/components/home/Testimonials";
import { getFeaturedDestinations, getLandscapeSummary, getLatestPosts, getStays, getTestimonials } from "@/lib/data/public";
import { SITE_DESCRIPTION, getSiteUrl } from "@/lib/site";

export const metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [destinations, landscapes, stays, posts, testimonials] = await Promise.all([
    getFeaturedDestinations(8),
    getLandscapeSummary(),
    getStays(),
    getLatestPosts(3),
    getTestimonials(),
  ]);
  const total = landscapes.reduce((n, l) => n + l.count, 0);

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
      <Hero destinationCount={total} />
      <DestinationCarousel destinations={destinations} total={total} />
      <LandscapeBrowse landscapes={landscapes} />
      <Adventures />
      <StayPicks stays={stays} />
      <LatestPosts posts={posts} />
      <Testimonials testimonials={testimonials} />
    </>
  );
}
