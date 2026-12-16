import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import TravelSearchBar from "@/components/home/TravelSearchBar";
import DestinationCard from "@/components/destinations/DestinationCard";
import SortSelect from "@/components/destinations/SortSelect";
import Pagination from "@/components/site/Pagination";
import styles from "@/components/destinations/DestinationsListing.module.css";
import { searchDestinations } from "@/lib/data/public";
import { DESTINATION_SORTS, LANDSCAPES, LANDSCAPE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export const metadata = {
  title: "Destinations",
  description: "Browse hand-picked Travify destinations: beaches, mountains, fjords, islands and cities. Filter by landscape and book online.",
  alternates: { canonical: "/destinations" },
};

function str(v) {
  return typeof v === "string" ? v : "";
}

export default async function DestinationsPage({ searchParams }) {
  const sp = await searchParams;
  const q = str(sp.q).trim().slice(0, 80);
  const landscapeParam = str(sp.landscape).toUpperCase();
  const landscape = LANDSCAPES.some((l) => l.value === landscapeParam) ? landscapeParam : null;
  const sort = DESTINATION_SORTS.some((s) => s.value === sp.sort) ? sp.sort : "recommended";
  const page = Math.max(1, Number.parseInt(str(sp.page), 10) || 1);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str(sp.date)) ? sp.date : "";

  const result = await searchDestinations({ q, landscape, sort, page, perPage: 9 });
  const hasFilters = Boolean(q || landscape || date);

  return (
    <>
      <PageHero
        title="Find Your Next Destination"
        subtitle="Hand-picked beaches, mountains, fjords and cities — each one ready to book in minutes."
        crumbs={[{ href: "/", label: "Home" }, { label: "Destinations" }]}
        searchDefault={q}
      />
      <TravelSearchBar defaults={{ q, date, landscape: landscape ? landscape.toLowerCase() : "" }} />
      <div className={styles.wrap}>
        <div className={styles.toolbar}>
          <div>
            <p className={styles.count} role="status">
              {result.total === 0
                ? "No destinations found"
                : `${result.total} destination${result.total === 1 ? "" : "s"}${hasFilters ? " match your search" : ""}`}
            </p>
            {hasFilters && (
              <div className={styles.chips}>
                {q && <span className={styles.chip}>“{q}”</span>}
                {landscape && <span className={styles.chip}>{LANDSCAPE_LABELS[landscape]}</span>}
                {date && <span className={styles.chip}>{formatDate(date)}</span>}
                <Link href="/destinations" className={styles.clear}>
                  Clear filters
                </Link>
              </div>
            )}
          </div>
          <SortSelect value={sort} />
        </div>

        {result.items.length > 0 ? (
          <ul className={styles.grid}>
            {result.items.map((d) => (
              <li key={d.id}>
                <DestinationCard destination={d} defaultDate={date || undefined} headingLevel={2} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h2>Nothing matches yet</h2>
            <p>Try a different place, landscape type or clear the filters to see every destination.</p>
            <Link href="/destinations" className="tv-btn tv-btn-dark">
              Show all destinations
            </Link>
          </div>
        )}

        <Pagination
          page={result.page}
          pages={result.pages}
          basePath="/destinations"
          params={{ q, landscape: landscape?.toLowerCase(), sort: sort === "recommended" ? "" : sort, date }}
        />
      </div>
    </>
  );
}
