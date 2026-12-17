import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { cultureGuides } from "@/content/culture";
import { getDestination } from "@/content/destinations";

export const metadata: Metadata = {
  title: "Culture",
  description: "How to greet people, what to do at the table and what to know before you visit seven countries.",
  alternates: { canonical: "/culture" },
};

export default function CulturePage() {
  return (
    <div className="pb-24">
      <PageHeader title="Good manners travel well">
        Small customs that make a big difference in the seven countries we visit.
      </PageHeader>
      <nav aria-label="Countries" className="wrap">
        <ul className="flex flex-wrap gap-2">
          {cultureGuides.map((guide) => (
            <li key={guide.id}>
              <a href={`#${guide.id}`} className="btn btn-quiet min-h-11 px-4">
                {guide.country}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="wrap mt-10">
        <div className="divide-y divide-line border-t border-line">
          {cultureGuides.map((guide) => (
            <section key={guide.id} id={guide.id} className="grid gap-8 py-12 lg:grid-cols-[1fr_2fr] lg:gap-16">
              <div>
                <h2 className="text-heading">{guide.country}</h2>
                <p className="mt-1 text-ink-soft">{guide.places}</p>
                <p className="mt-6 inline-block rounded-2xl bg-sand px-5 py-4">
                  <span lang={guide.phrase.lang} className="block font-display text-2xl font-semibold">
                    {guide.phrase.text}
                  </span>
                  {guide.phrase.meaning}
                </p>
              </div>
              <div className="max-w-[62ch] space-y-6">
                <div>
                  <h3 className="text-xl">Greeting people</h3>
                  <p className="mt-1">{guide.greeting}</p>
                </div>
                <div>
                  <h3 className="text-xl">At the table</h3>
                  <p className="mt-1">{guide.table}</p>
                </div>
                <div>
                  <h3 className="text-xl">Good to know</h3>
                  <p className="mt-1">{guide.goodToKnow}</p>
                </div>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {guide.destinations.map((slug) => (
                    <li key={slug}>
                      <Link href={`/destinations/${slug}`} className="link">
                        {getDestination(slug)!.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
