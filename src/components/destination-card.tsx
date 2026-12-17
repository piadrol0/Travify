import Image from "next/image";
import Link from "next/link";
import type { Destination } from "@/content/destinations";
import { money, plural } from "@/lib/format";
import { SeasonStrip } from "./season-strip";

type Props = {
  destination: Destination;
  heading?: "h2" | "h3";
  sizes?: string;
  eager?: boolean;
};

export function DestinationCard({
  destination: d,
  heading: Heading = "h3",
  sizes = "(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw",
  eager = false,
}: Props) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="aspect-4/3 overflow-hidden rounded-xl bg-shallows">
        <Image
          src={d.image}
          alt={d.alt}
          sizes={sizes}
          quality={60}
          loading={eager ? "eager" : "lazy"}
          className="size-full object-cover"
        />
      </div>
      <p className="mt-4 text-ink-soft">
        {d.place}, {d.country}
      </p>
      <Heading className="text-2xl leading-tight">
        <Link
          href={`/destinations/${d.slug}`}
          className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
        >
          {d.title}
        </Link>
      </Heading>
      <div className="mt-3">
        <SeasonStrip months={d.bestMonths} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-4 pt-4">
        <p className="leading-tight">
          <span className="text-xl font-semibold">{money(d.price)}</span>
          <span className="block text-sm text-ink-soft">per person, {plural(d.nights, "night")}</span>
        </p>
        <Link
          href={`/book/${d.slug}`}
          aria-label={`Book now: ${d.title}`}
          className="btn btn-primary relative z-10 min-h-11 px-5"
        >
          Book now
        </Link>
      </div>
    </article>
  );
}
