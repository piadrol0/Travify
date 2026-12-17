import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking-form";
import { Loading, PageHeader } from "@/components/page-header";
import { destinations } from "@/content/destinations";
import { stays } from "@/content/stays";
import { addDays } from "@/lib/dates";
import { BOOKING_LEAD_DAYS, BOOKING_WINDOW_DAYS } from "@/lib/limits";
import { getUser } from "@/server/auth";
import { getBookable } from "@/server/bookings";
import { getToday } from "@/server/today";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => [...destinations, ...stays].map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getBookable((await params).slug);
  return { title: item ? `Book ${item.name}` : "Page not found", robots: { index: false } };
}

async function Form({ slug }: { slug: string }) {
  const item = getBookable(slug);
  if (!item) notFound();
  const user = await getUser();
  const today = await getToday();
  return (
    <BookingForm
      item={
        item.kind === "trip"
          ? { kind: "trip", slug, price: item.trip.price, nights: item.trip.nights, bestMonths: item.trip.bestMonths }
          : { kind: "stay", slug, price: item.stay.price, units: item.stay.units, sleeps: item.stay.sleeps }
      }
      earliest={addDays(today, BOOKING_LEAD_DAYS)}
      latest={addDays(today, BOOKING_WINDOW_DAYS)}
      person={user ? { name: user.name, email: user.email } : undefined}
    />
  );
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const item = getBookable(slug);
  if (!item) notFound();
  return (
    <div className="pb-24">
      <PageHeader title={`Book ${item.name}`}>
        <Link href={item.href} className="link text-lg">
          {item.kind === "trip" ? "Read about this trip" : "Read about this stay"}
        </Link>
      </PageHeader>
      <div className="wrap">
        <Suspense fallback={<Loading label="Loading the booking form…" />}>
          <Form slug={slug} />
        </Suspense>
      </div>
    </div>
  );
}
