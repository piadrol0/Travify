import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PiCheck } from "react-icons/pi";
import { getDestination } from "@/content/destinations";
import { getStay, stays } from "@/content/stays";
import { money, plural } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => stays.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const stay = getStay((await params).slug);
  if (!stay) return { title: "Page not found" };
  return {
    title: `${stay.name}, ${stay.place}`,
    description: stay.summary,
    alternates: { canonical: `/stays/${stay.slug}` },
    openGraph: { images: [stay.image.src] },
  };
}

export default async function StayPage({ params }: Props) {
  const stay = getStay((await params).slug);
  if (!stay) notFound();
  const destination = getDestination(stay.destination);
  return (
    <div className="pb-24">
      <div className="wrap pt-8">
        <Link href="/stays" className="link">
          All stays
        </Link>
        <p className="mt-6 text-lg text-ink-soft">{stay.place}</p>
        <h1 className="max-w-[20ch] text-title">{stay.name}</h1>
        <div className="mt-5 flex items-center justify-between gap-4 lg:hidden">
          <p className="leading-tight">
            <span className="font-display text-3xl font-semibold">{money(stay.price)}</span>
            <span className="block text-ink-soft">per night, sleeps {stay.sleeps}</span>
          </p>
          <Link href={`/book/${stay.slug}`} className="btn btn-primary">
            Book now
          </Link>
        </div>
      </div>
      <div className="wrap mt-8 grid items-start gap-10 lg:grid-cols-[1.75fr_1fr] lg:gap-14">
        <div>
          <div className="aspect-3/2 overflow-hidden rounded-2xl bg-shallows">
            <Image
              src={stay.image}
              alt={stay.alt}
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 46rem, 92vw"
              quality={75}
              className="size-full object-cover"
            />
          </div>
          <p className="mt-9 max-w-[42ch] font-display text-2xl font-semibold leading-snug sm:text-3xl">
            {stay.summary}
          </p>
          <div className="mt-6 max-w-[65ch] space-y-5">
            {stay.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {destination && (
            <p className="mt-8">
              <Link href={`/destinations/${destination.slug}`} className="link">
                See our trip to {destination.place}
              </Link>
            </p>
          )}
        </div>
        <aside aria-label="Book this stay" className="rounded-2xl bg-foam p-6 sm:p-8 lg:sticky lg:top-6">
          <p className="leading-tight">
            <span className="font-display text-4xl font-semibold">{money(stay.price)}</span>
            <span className="mt-1 block text-ink-soft">per night, sleeps {stay.sleeps}</span>
          </p>
          <Link href={`/book/${stay.slug}`} className="btn btn-primary mt-5 w-full">
            Book now
          </Link>
          <p className="mt-3 text-sm text-ink-soft">You don&apos;t pay on the website. We confirm your dates first.</p>
          <h2 className="mt-6 border-t border-line pt-5 text-xl">What you get</h2>
          <ul className="mt-3 space-y-2">
            {stay.amenities.map((item) => (
              <li key={item} className="flex gap-2.5">
                <PiCheck aria-hidden="true" className="mt-1 shrink-0 text-xl text-lagoon" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-line pt-5 text-ink-soft">{plural(stay.units, "room")} in total</p>
        </aside>
      </div>
    </div>
  );
}
