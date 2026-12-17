import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { Loading } from "@/components/page-header";
import { StatusLabel } from "@/components/status-label";
import { formatDate, nightsBetween } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { cancelBooking } from "@/server/actions/bookings";
import { getUser } from "@/server/auth";
import { bookingTitle, getBookable, getBooking } from "@/server/bookings";
import { getToday } from "@/server/today";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

type Props = { params: Promise<{ ref: string }> };

const next = {
  requested: "We have your request. We'll check your dates, then show the answer on this page.",
  confirmed: "Your dates are confirmed. We'll contact you to arrange payment.",
  declined: "We can't offer those dates. Choose others, or send us a message and we'll help.",
  cancelled: "This booking is cancelled. There is nothing more to do.",
};

async function Details({ params }: Props) {
  const booking = await getBooking((await params).ref);
  if (!booking) redirect("/bookings");
  const user = await getUser();
  const item = getBookable(booking.item);
  const open = ["requested", "confirmed"].includes(booking.status) && booking.start_date > (await getToday());

  return (
    <div className="wrap pb-24 pt-12 sm:pt-20">
      <StatusLabel status={booking.status} />
      <h1 className="mt-4 max-w-[22ch] text-title">{bookingTitle(booking)}</h1>
      <p className="mt-5 max-w-[55ch] text-xl text-ink-soft">{next[booking.status]}</p>

      <dl className="mt-10 grid max-w-3xl gap-x-10 gap-y-6 rounded-2xl bg-foam p-6 sm:grid-cols-2 sm:p-8">
        <Item label="Reference">{booking.ref}</Item>
        <Item label="Dates">
          {formatDate(booking.start_date)} to {formatDate(booking.end_date)} (
          {plural(nightsBetween(booking.start_date, booking.end_date), "night")})
        </Item>
        <Item label={booking.kind === "trip" ? "Travelers" : "Rooms and guests"}>
          {booking.kind === "trip"
            ? booking.guests
            : `${plural(booking.units, "room")}, ${plural(booking.guests, "guest")}`}
        </Item>
        <Item label="Total">{money(booking.total)}</Item>
        <Item label="Booked by">
          {booking.name}
          <br />
          {booking.email}
          {booking.phone && (
            <>
              <br />
              {booking.phone}
            </>
          )}
        </Item>
        {booking.note && <Item label="Your note">{booking.note}</Item>}
      </dl>

      {!user && (
        <p className="mt-6 max-w-[60ch]">
          Keep your reference. With it and your email address you can{" "}
          <Link href="/bookings" className="link">
            open this booking
          </Link>{" "}
          on any device.
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {item && (
          <Link href={item.href} className="btn btn-quiet">
            {item.kind === "trip" ? "See the trip" : "See the stay"}
          </Link>
        )}
        <Link href="/contact?topic=booking" className="btn btn-quiet">
          Ask a question
        </Link>
        {open && (
          <ConfirmButton
            action={cancelBooking}
            name="ref"
            value={booking.ref}
            label="Cancel booking"
            question="Cancel this booking?"
            explanation="You'll lose these dates. To travel after all, you would need to book again."
            keepLabel="Keep booking"
          />
        )}
      </div>
    </div>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 break-words">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

export default function BookingPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading label="Loading your booking…" />}>
      <Details params={params} />
    </Suspense>
  );
}
