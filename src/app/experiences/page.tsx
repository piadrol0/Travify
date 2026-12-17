import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getDestination } from "@/content/destinations";
import { experiences } from "@/content/experiences";

export const metadata: Metadata = {
  title: "Experiences",
  description: "Snorkelling, local guides, good timing and comfortable stays. What to expect from a trip with Travify.",
  alternates: { canonical: "/experiences" },
};

export default function ExperiencesPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Elevate your adventures">
        What to expect on every trip, and the places where each one is at its strongest.
      </PageHeader>
      <div className="wrap">
        <div className="divide-y divide-line border-t border-line">
          {experiences.map((item) => (
            <section key={item.id} id={item.id} className="grid gap-8 py-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
              <div>
                <h2 className="text-heading">{item.title}</h2>
                <p className="mt-4 max-w-[52ch]">{item.body}</p>
              </div>
              <ul className="grid grid-cols-3 gap-4 sm:gap-6">
                {item.destinations.map((slug) => {
                  const d = getDestination(slug)!;
                  return (
                    <li key={slug} className="group relative">
                      <Image
                        src={d.image}
                        alt=""
                        sizes="(min-width: 1024px) 13rem, 30vw"
                        quality={60}
                        className="aspect-square w-full rounded-xl object-cover"
                      />
                      <Link
                        href={`/destinations/${slug}`}
                        className="mt-2 block font-semibold leading-tight decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                      >
                        {d.place}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
