import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DestinationCard } from "@/components/destination-card";
import { PageHeader } from "@/components/page-header";
import { TripFinder } from "@/components/trip-finder";
import { landscapes, searchDestinations, type Landscape } from "@/content/destinations";
import { describeMonths, isISODate, monthsInRange } from "@/lib/dates";
import { plural } from "@/lib/format";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Search nine destinations by place, travel dates or landscape, and see the best months for each one.",
  alternates: { canonical: "/destinations" },
};

type Search = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

async function Results({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = first(search.q).slice(0, 100);
  const from = isISODate(first(search.from)) ? first(search.from) : "";
  const to = isISODate(first(search.to)) ? first(search.to) : "";
  const type = first(search.type) in landscapes ? (first(search.type) as Landscape) : undefined;

  const start = from || to;
  const end = to || from;
  const backwards = Boolean(start && end < start);
  const months = start && !backwards ? monthsInRange(start, end) : [];
  const results = searchDestinations({ q, type, months });
  const filtered = Boolean(q || type || start);

  const about = [
    q && `matching “${q}”`,
    type && `in ${landscapes[type].toLowerCase()}`,
    months.length > 0 && `at their best in ${describeMonths(months)}`,
  ].filter(Boolean);

  return (
    <>
      <div className="wrap">
        <TripFinder key={JSON.stringify(search)} values={{ q, from, to, type }} />
        {backwards && (
          <p role="alert" className="mt-4 font-semibold text-alert">
            The end date is before the start date, so the dates were ignored.
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <div role="status">
            <h2 className="text-2xl">
              {plural(results.length, "place")} {about.join(", ")}
            </h2>
          </div>
          {filtered && (
            <Link href="/destinations" className="link">
              Clear search
            </Link>
          )}
        </div>
      </div>
      {results.length > 0 ? (
        <ul className="wrap mt-6 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((d, index) => (
            <li key={d.slug}>
              <DestinationCard destination={d} eager={index < 3} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="wrap mt-6">
          <div className="rounded-xl bg-foam p-7 sm:p-10">
            <p className="max-w-[55ch] text-lg">
              Nothing fits all of that. Try fewer words, other dates or a different landscape. If you have somewhere
              particular in mind, tell us and we&apos;ll see what we can do.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/destinations" className="btn btn-primary">
                See all destinations
              </Link>
              <Link href="/contact?topic=trip" className="btn btn-quiet">
                Ask about a place
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ResultsPlaceholder() {
  return (
    <div className="wrap" aria-hidden="true">
      <div className="h-[21rem] rounded-2xl bg-foam sm:h-56 lg:h-[4.75rem] lg:rounded-full" />
      <div className="mt-10 h-8" />
      <div className="mt-6 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-[28rem]">
            <div className="aspect-4/3 rounded-xl bg-foam" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DestinationsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <div className="pb-24">
      <PageHeader title="Find your place">
        Add your dates to see only the places that are at their best while you&apos;re away.
      </PageHeader>
      <Suspense fallback={<ResultsPlaceholder />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
