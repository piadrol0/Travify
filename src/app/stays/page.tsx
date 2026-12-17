import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { stays } from "@/content/stays";
import { money } from "@/lib/format";

export const metadata: Metadata = {
  title: "Stays",
  description:
    "Four places to stay near our favourite destinations, from a fishing cabin in Lofoten to a beach hotel in Lombok.",
  alternates: { canonical: "/stays" },
};

export default function StaysPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Where comfort meets convenience">
        Our top stay picks for you. Book one on its own, or add it to a trip.
      </PageHeader>
      <ul className="wrap space-y-16">
        {stays.map((stay, index) => (
          <li key={stay.slug} className="group relative grid items-center gap-6 md:grid-cols-2 md:gap-12">
            <div className={`aspect-3/2 overflow-hidden rounded-2xl bg-shallows ${index % 2 ? "md:order-2" : ""}`}>
              <Image
                src={stay.image}
                alt={stay.alt}
                sizes="(min-width: 768px) 36rem, 92vw"
                quality={60}
                loading={index === 0 ? "eager" : "lazy"}
                className="size-full object-cover"
              />
            </div>
            <div>
              <p className="text-ink-soft">{stay.place}</p>
              <h2 className="text-heading">
                <Link
                  href={`/stays/${stay.slug}`}
                  className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {stay.name}
                </Link>
              </h2>
              <p className="mt-3 max-w-[48ch]">{stay.summary}</p>
              <p className="mt-4">
                <span className="text-2xl font-semibold">{money(stay.price)}</span>{" "}
                <span className="text-ink-soft">per night, sleeps {stay.sleeps}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
