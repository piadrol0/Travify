import "server-only";
import { getDestination } from "@/content/destinations";
import { getStay } from "@/content/stays";
import { getUser } from "./auth";
import { query, run } from "./db";
import { holdsKey } from "./references";

export type BookingStatus = "requested" | "confirmed" | "declined" | "cancelled";

export type Booking = {
  ref: string;
  user_id: string | null;
  kind: "trip" | "stay";
  item: string;
  start_date: string;
  end_date: string;
  guests: number;
  units: number;
  total: number;
  name: string;
  email: string;
  phone: string;
  note: string;
  status: BookingStatus;
  created_at: number;
};

type BookingRow = Booking & { access_key: string };

/** Finds the trip or stay behind a booking link. */
export function getBookable(slug: string) {
  const trip = getDestination(slug);
  if (trip) return { kind: "trip" as const, trip, name: trip.title, href: `/destinations/${slug}` };
  const stay = getStay(slug);
  if (stay) return { kind: "stay" as const, stay, name: stay.name, href: `/stays/${slug}` };
  return null;
}

export const bookingTitle = (booking: Pick<Booking, "item">) =>
  getBookable(booking.item)?.name ?? "A trip we no longer offer";

/**
 * Saves a booking. For stays it first checks that enough rooms are free on
 * every night, in the same statement, so two people can't take the last room.
 * Returns false when there is no room left.
 */
export async function insertBooking(booking: Omit<BookingRow, "status" | "created_at">, capacity: number | null) {
  const b = booking;
  const values = [
    b.ref,
    b.access_key,
    b.user_id,
    b.kind,
    b.item,
    b.start_date,
    b.end_date,
    b.guests,
    b.units,
    b.total,
    b.name,
    b.email,
    b.phone,
    b.note,
  ];
  const columns = `ref, access_key, user_id, kind, item, start_date, end_date,
    guests, units, total, name, email, phone, note`;
  const marks = values.map(() => "?").join(", ");

  if (capacity === null) {
    return (await run(`INSERT INTO bookings (${columns}) VALUES (${marks})`, values)) === 1;
  }
  return (
    (await run(
      `INSERT INTO bookings (${columns})
       SELECT ${marks} WHERE ? >= (
         WITH RECURSIVE nights(d) AS (
           SELECT date(?) UNION ALL SELECT date(d, '+1 day') FROM nights WHERE date(d, '+1 day') < ?
         )
         SELECT COALESCE(MAX(taken), 0) FROM (
           SELECT (SELECT COALESCE(SUM(units), 0) FROM bookings
                   WHERE item = ? AND kind = 'stay' AND status IN ('requested', 'confirmed')
                     AND start_date <= d AND end_date > d) AS taken
           FROM nights
         )
       )`,
      [...values, capacity - b.units, b.start_date, b.end_date, b.item],
    )) === 1
  );
}

/** Returns a booking only to its owner, an admin, or the browser that made it. */
export async function getBooking(ref: string): Promise<Booking | null> {
  const [row] = await query<BookingRow>("SELECT * FROM bookings WHERE ref = ?", [ref]);
  if (!row) return null;
  const user = await getUser();
  const allowed = user?.role === "admin" || (user && user.id === row.user_id) || (await holdsKey(ref, row.access_key));
  if (!allowed) return null;
  const { access_key: _, ...booking } = row;
  return booking;
}

export const listBookingsFor = (userId: string) =>
  query<Booking>("SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC", [userId]);
