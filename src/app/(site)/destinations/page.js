import Link from "next/link";
import { IoClose } from "react-icons/io5";
import PageHero from "@/components/site/PageHero";
import TripFinder from "@/components/home/TripFinder";
import DestinationCard from "@/components/destinations/DestinationCard";
import ListingSelect from "@/components/destinations/ListingSelect";
import Pagination from "@/components/site/Pagination";
import styles from "@/components/destinations/DestinationsListing.module.css";
import { getDestinationCountries, searchDestinations } from "@/lib/data/public";
import { DESTINATION_SORTS, LANDSCAPES, LANDSCAPE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { qs } from "@/lib/admin-query";

export const metadata = {
  title: "Destinations",
  description: "Browse hand-picked Travify destinations: beaches, mountains, fjords, islands and cities. Filter by landscape or country and book online.",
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

  const countries = await getDestinationCountries();
  const countryParam = str(sp.country).trim().toLowerCase();
  const country = countries.find((c) => c.country.toLowerCase() === countryParam)?.country || null;

  const result = await searchDestinations({ q, landscape, country, sort, page, perPage: 9 });
  const hasFilters = Boolean(q || landscape || country || date);
  const base = { q, landscape: landscape?.toLowerCase(), country: country?.toLowerCase(), date, sort: sort === "recommended" ? "" : sort };
  const without = (key) => `/destinations${qs({ ...base, [key]: "" })}`;
  const withLandscape = (value) => `/destinations${qs({ ...base, landscape: value, page: "" })}`;

  return (
    <>
      <PageHero
        title="Find your next destination"
        subtitle="Hand-picked beaches, mountains, fjords and cities — each one ready to book in minutes."
        crumbs={[{ href: "/", label: "Home" }, { label: "Destinations" }]}
      />
      <div className={`tv-container ${styles.finderWrap}`}>
        <TripFinder tone="flat" defaults={{ q, date, landscape: landscape ? landscape.toLowerCase() : "" }} />
      </div>

      <div className={`tv-container ${styles.wrap}`}>
        <ul className={styles.quick} aria-label="Filter by landscape">
          <li>
            <Link href={withLandscape("")} className={styles.chip} aria-current={!landscape ? "true" : undefined}>
              All landscapes
            </Link>
          </li>
          {LANDSCAPES.map((l) => (
            <li key={l.value}>
              <Link href={withLandscape(l.value.toLowerCase())} className={styles.chip} aria-current={landscape === l.value ? "true" : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.toolbar}>
          <div>
            <p className={styles.count} role="status">
              {result.total === 0
                ? "No destinations found"
                : `${result.total} destination${result.total === 1 ? "" : "s"}${hasFilters ? " match your search" : ""}`}
            </p>
            {hasFilters && (
              <div className={styles.filters}>
                {q && (
                  <Link href={without("q")} className={styles.filter} aria-label={`Remove search “${q}”`}>
                    “{q}” <IoClose aria-hidden="true" />
                  </Link>
                )}
                {landscape && (
                  <Link href={without("landscape")} className={styles.filter} aria-label={`Remove ${LANDSCAPE_LABELS[landscape]} filter`}>
                    {LANDSCAPE_LABELS[landscape]} <IoClose aria-hidden="true" />
                  </Link>
                )}
                {country && (
                  <Link href={without("country")} className={styles.filter} aria-label={`Remove ${country} filter`}>
                    {country} <IoClose aria-hidden="true" />
                  </Link>
                )}
                {date && (
                  <Link href={without("date")} className={styles.filter} aria-label="Remove travel date">
                    {formatDate(date)} <IoClose aria-hidden="true" />
                  </Link>
                )}
                <Link href="/destinations" className={styles.clear}>
                  Clear all
                </Link>
              </div>
            )}
          </div>
          <div className={styles.selects}>
            <ListingSelect
              name="country"
              label="Country"
              value={country?.toLowerCase() || ""}
              fallback=""
              options={[{ value: "", label: "All countries" }, ...countries.map((c) => ({ value: c.country.toLowerCase(), label: `${c.country} (${c.count})` }))]}
            />
            <ListingSelect name="sort" label="Sort" value={sort} fallback="recommended" options={DESTINATION_SORTS} />
          </div>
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
            <p>Try another place or landscape, or clear the filters to see every destination. Our team can also plan a custom trip for you.</p>
            <div className={styles.emptyActions}>
              <Link href="/destinations" className="tv-btn tv-btn-primary">
                Show all destinations
              </Link>
              <Link href="/contact" className="tv-btn tv-btn-secondary">
                Ask our team
              </Link>
            </div>
          </div>
        )}

        <Pagination
          page={result.page}
          pages={result.pages}
          basePath="/destinations"
          params={{ q, landscape: landscape?.toLowerCase(), country: country?.toLowerCase(), sort: sort === "recommended" ? "" : sort, date }}
        />
      </div>
    </>
  );
}
