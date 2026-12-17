import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { destinations } from "@/content/destinations";
import { site } from "@/content/site";
import surfWalkers from "@/images/surf-walkers.jpg";

export const metadata: Metadata = {
  title: "About us",
  description: "Travify offers a short list of places and an honest answer about when to visit them.",
  alternates: { canonical: "/about" },
};

const principles = [
  {
    title: "A short list",
    body: `We offer ${destinations.length} destinations. That is few enough to know each of them well.`,
  },
  {
    title: "The right month first",
    body: "The same place can be wonderful in June and miserable in November. We show you the good months before we show you a price.",
  },
  {
    title: "No surprises",
    body: "Every trip page says what is included, how to get there and what can go wrong with the weather.",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-24">
      <PageHeader title="We'd rather you went at the right time">
        Travify is a small travel company based in {site.location}. We offer a short list of places and an honest answer
        about when to visit them.
      </PageHeader>
      <div className="wrap">
        <Image
          src={surfWalkers}
          alt="People walking along a wide beach beside breaking waves, seen from above"
          preload
          fetchPriority="high"
          sizes="(min-width: 1280px) 72rem, 92vw"
          quality={75}
          className="aspect-3/2 w-full rounded-2xl object-cover sm:aspect-21/9"
        />
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {principles.map((item) => (
            <section key={item.title}>
              <h2 className="text-3xl">{item.title}</h2>
              <p className="mt-2">{item.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/destinations" className="btn btn-primary">
            See all destinations
          </Link>
          <Link href="/contact" className="btn btn-quiet">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
