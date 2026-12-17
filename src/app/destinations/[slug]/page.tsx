import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PiCheck } from "react-icons/pi";
import { DestinationCard } from "@/components/destination-card";
import { SeasonStrip } from "@/components/season-strip";
import { cultureGuides } from "@/content/culture";
import { destinations, getDestination } from "@/content/destinations";
import { stays } from "@/content/stays";
import { describeMonths } from "@/lib/dates";
import { money, plural } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => destinations.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const destination = getDestination((await params).slug);
  if (!destination) return { title: "Page not found" };
  return {
    title: `${destination.title}, ${destination.country}`,
    description: destination.summary,
    alternates: { canonical: `/destinations/${destination.slug}` },
    openGraph: { images: [destination.image.src] },
  };
}

export default async function DestinationPage({ params }: Props) {
  const d = getDestination((await params).slug);
  if (!d) notFound();

  const stay = stays.find((s) => s.destination === d.slug);
  const culture = cultureGuides.find((guide) => guide.destinations.includes(d.slug));
  const similar = destinations
    .filter((other) => other.slug !== d.slug)
    .sort((a, b) => shared(b.landscapes, d.landscapes) - shared(a.landscapes, d.landscapes))
    .slice(0, 3);

  return (
    <div className="pb-24">
      <div className="wrap pt-8">
        <Link href="/destinations" className="link">
          All destinations
        </Link>
        <p className="mt-6 text-lg text-ink-soft">
          {d.place}, {d.country}
        </p>
        <h1 className="max-w-[20ch] text-title">{d.title}</h1>
        <div className="mt-5 flex items-center justify-between gap-4 lg:hidden">
          <p className="leading-tight">
            <span className="font-display text-3xl font-semibold">{money(d.price)}</span>
            <span className="block text-ink-soft">per person, {plural(d.nights, "night")}</span>
          </p>
          <Link href={`/book/${d.slug}`} className="btn btn-primary">
            Book now
          </Link>
        </div>
      </div>

      <div className="wrap mt-8 grid items-start gap-10 lg:grid-cols-[1.75fr_1fr] lg:gap-14">
        <div>
          <div className="aspect-3/2 overflow-hidden rounded-2xl bg-shallows">
            <Image
              src={d.image}
              alt={d.alt}
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 46rem, 92vw"
              quality={75}
              className="size-full object-cover"
            />
          </div>
          <p className="mt-9 max-w-[42ch] font-display text-2xl font-semibold leading-snug sm:text-3xl">{d.summary}</p>
          <div className="mt-6 max-w-[65ch] space-y-5">
            {d.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-14 text-3xl">When to go</h2>
          <p className="mb-5 mt-3 max-w-[65ch]">{d.seasonNote}</p>
          <SeasonStrip months={d.bestMonths} size="large" />

          <h2 className="mt-14 text-3xl">What you&apos;ll do</h2>
          <ul className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {d.highlights.map((item) => (
              <li key={item} className="border-t-2 border-lagoon pt-3">
                {item}
              </li>
            ))}
          </ul>

          <h2 className="mt-14 text-3xl">Getting there</h2>
          <p className="mt-3 max-w-[65ch]">{d.gettingThere} Flights are not included.</p>
          {culture && (
            <p className="mt-4">
              <Link href={`/culture#${culture.id}`} className="link">
                Read our notes on local customs in {culture.country}
              </Link>
            </p>
          )}
        </div>

        <aside aria-label="Book this trip" className="rounded-2xl bg-foam p-6 sm:p-8 lg:sticky lg:top-6">
          <p className="leading-tight">
            <span className="font-display text-4xl font-semibold">{money(d.price)}</span>
            <span className="mt-1 block text-ink-soft">per person, {plural(d.nights, "night")}</span>
          </p>
          <Link href={`/book/${d.slug}`} className="btn btn-primary mt-5 w-full">
            Book now
          </Link>
          <p className="mt-3 text-sm text-ink-soft">You don&apos;t pay on the website. We confirm your dates first.</p>
          <dl className="mt-6 space-y-4 border-t border-line pt-5">
            <div>
              <dt className="font-semibold">Best months</dt>
              <dd>{describeMonths(d.bestMonths)}</dd>
            </div>
            <div>
              <dt className="font-semibold">Where</dt>
              <dd>
                {d.region}, {d.country}
              </dd>
            </div>
          </dl>
          <h2 className="mt-6 border-t border-line pt-5 text-xl">What&apos;s included</h2>
          <ul className="mt-3 space-y-2">
            {d.included.map((item) => (
              <li key={item} className="flex gap-2.5">
                <PiCheck aria-hidden="true" className="mt-1 shrink-0 text-xl text-lagoon" />
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {stay && (
        <section className="wrap mt-20">
          <Link
            href={`/stays/${stay.slug}`}
            className="group grid overflow-hidden rounded-2xl bg-sand sm:grid-cols-[1fr_1.4fr]"
          >
            <Image
              src={stay.image}
              alt={stay.alt}
              sizes="(min-width: 640px) 28rem, 92vw"
              quality={60}
              className="h-56 w-full object-cover sm:h-full sm:max-h-80"
            />
            <span className="block self-center p-7 sm:p-10">
              <span className="block font-display text-3xl font-semibold leading-tight decoration-2 underline-offset-4 group-hover:underline">
                {stay.name}
              </span>
              <span className="mt-2 block max-w-[50ch]">{stay.summary}</span>
              <span className="mt-4 block font-semibold">{money(stay.price)} per night</span>
            </span>
          </Link>
        </section>
      )}

      <section className="wrap mt-20">
        <h2 className="text-heading">You might also like</h2>
        <ul className="mt-8 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((other) => (
            <li key={other.slug}>
              <DestinationCard destination={other} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const shared = (a: string[], b: string[]) => a.filter((item) => b.includes(item)).length;
