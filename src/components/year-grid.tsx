import Link from "next/link";
import { destinations } from "@/content/destinations";
import { SeasonStrip } from "./season-strip";

/** Every destination against the twelve months of the year. */
export function YearGrid() {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {destinations.map((d) => (
        <li key={d.slug}>
          <Link
            href={`/destinations/${d.slug}`}
            className="group grid items-center gap-x-8 gap-y-2 py-3 sm:grid-cols-[14rem_1fr]"
          >
            <span className="leading-tight">
              <span className="font-semibold decoration-2 underline-offset-4 group-hover:underline">{d.place}</span>
              <span className="text-ink-soft">, {d.country}</span>
            </span>
            <SeasonStrip months={d.bestMonths} size="large" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
