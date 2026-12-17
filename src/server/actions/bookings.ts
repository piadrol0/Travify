"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { addDays, isISODate, nightsBetween, toISO } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { BOOKING_LEAD_DAYS, BOOKING_WINDOW_DAYS, MAX_NIGHTS, MAX_TRIP_GUESTS } from "@/lib/limits";
import { getUser } from "../auth";
import { bookingTitle, getBookable, getBooking, insertBooking } from "../bookings";
import { query, run } from "../db";
import { failed, fields, isBot, parse, tooMany } from "../forms";
import { notify } from "../notifications";
import { getOrder } from "../orders";
import { isRateLimited } from "../rate-limit";
import { refreshPersonalPages } from "../refresh";
import { newAccessKey, newReference, rememberReference } from "../references";

const date = (message: string) => z.string().refine(isISODate, message);

const contact = {
  name: fields.name,
  email: fields.email,
  phone: z.string().trim().max(40, "Use 40 characters or fewer.").default(""),
  note: z.string().trim().max(1000, "Use 1,000 characters or fewer.").default(""),
};

export async function createBooking(_: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: "success", message: "Thanks." };
  const item = getBookable(String(formData.get("item")));
  if (!item) return failed("This trip is no longer available. Choose another one.", formData);

  const today = toISO(Date.now());
  const earliest = addDays(today, BOOKING_LEAD_DAYS);
  const latest = addDays(today, BOOKING_WINDOW_DAYS);
  const start = date("Choose a start date.").refine(
    (value) => value >= earliest && value <= latest,
    `Choose a date at least ${BOOKING_LEAD_DAYS} days from now and within ${Math.round(BOOKING_WINDOW_DAYS / 30)} months.`,
  );

  let details;
  if (item.kind === "trip") {
    const { data, state } = parse(
      z.object({
        ...contact,
        start,
        guests: z.coerce
          .number()
          .int()
          .min(1, "Add at least one traveler.")
          .max(MAX_TRIP_GUESTS, `For more than ${MAX_TRIP_GUESTS} travelers, contact us.`),
      }),
      formData,
    );
    if (state) return state;
    details = {
      ...data,
      item: item.trip.slug,
      end: addDays(data.start, item.trip.nights),
      units: 0,
      total: item.trip.price * data.guests,
    };
  } else {
    const { stay } = item;
    const { data, state } = parse(
      z
        .object({
          ...contact,
          start,
          end: date("Choose a check-out date."),
          units: z.coerce
            .number()
            .int()
            .min(1, "Choose at least one room.")
            .max(stay.units, `There are only ${stay.units} rooms.`),
          guests: z.coerce.number().int().min(1, "Add at least one guest."),
        })
        .superRefine((value, context) => {
          const nights = nightsBetween(value.start, value.end);
          if (nights < 1)
            context.addIssue({ code: "custom", path: ["end"], message: "Check-out must be after check-in." });
          if (nights > MAX_NIGHTS)
            context.addIssue({ code: "custom", path: ["end"], message: `Stays can be up to ${MAX_NIGHTS} nights.` });
          if (value.guests > stay.sleeps * value.units) {
            context.addIssue({
              code: "custom",
              path: ["guests"],
              message: `Each room sleeps ${stay.sleeps}. Add a room or fewer guests.`,
            });
          }
        }),
      formData,
    );
    if (state) return state;
    details = { ...data, item: stay.slug, total: stay.price * data.units * nightsBetween(data.start, data.end) };
  }

  if (await isRateLimited("booking", 20, 60)) return tooMany(formData);

  const user = await getUser();
  const ref = newReference("T");
  const access_key = newAccessKey();
  const saved = await insertBooking(
    {
      ref,
      access_key,
      user_id: user?.id ?? null,
      kind: item.kind,
      item: details.item,
      start_date: details.start,
      end_date: details.end,
      guests: details.guests,
      units: details.units,
      total: details.total,
      name: details.name,
      email: details.email,
      phone: details.phone,
      note: details.note,
    },
    item.kind === "stay" ? item.stay.units : null,
  );
  if (!saved) {
    return failed("Not enough rooms are free on those nights. Try other dates or fewer rooms.", formData, {
      start: "Fully booked for part of this stay.",
    });
  }

  if (user) {
    await notify(
      user.id,
      `Booking ${ref} received`,
      `We have your request for ${item.name}. We'll confirm it here.`,
      `/bookings/${ref}`,
    );
  } else {
    await rememberReference(ref, access_key);
  }
  refreshPersonalPages();
  redirect(`/bookings/${ref}`);
}

export async function cancelBooking(formData: FormData) {
  const booking = await getBooking(String(formData.get("ref")));
  if (!booking) redirect("/bookings");
  const changed = await run(
    `UPDATE bookings SET status = 'cancelled'
     WHERE ref = ? AND status IN ('requested', 'confirmed') AND start_date > date('now')`,
    [booking.ref],
  );
  if (changed && booking.user_id) {
    await notify(
      booking.user_id,
      `Booking ${booking.ref} cancelled`,
      `Your booking for ${bookingTitle(booking)} is cancelled.`,
      `/bookings/${booking.ref}`,
    );
  }
  refreshPersonalPages();
}

export async function cancelOrder(formData: FormData) {
  const order = await getOrder(String(formData.get("ref")));
  if (!order) redirect("/bookings");
  await run("UPDATE orders SET status = 'cancelled' WHERE ref = ? AND status = 'received'", [order.ref]);
  refreshPersonalPages();
}

/** Opens a booking or order for someone without an account, using its reference and email. */
export async function findBooking(_: FormState, formData: FormData): Promise<FormState> {
  const { data, state } = parse(
    z.object({
      ref: z
        .string()
        .transform((value) => value.replace(/\s/g, "").toUpperCase())
        .pipe(z.string().regex(/^[TS][A-Z0-9]{8}$/, "References have nine characters, like T7KQ2M9XD.")),
      email: fields.email,
    }),
    formData,
  );
  if (state) return state;
  if (await isRateLimited("lookup", 10, 15)) return tooMany(formData);

  const isTrip = data.ref.startsWith("T");
  const [row] = await query<{ access_key: string }>(
    `SELECT access_key FROM ${isTrip ? "bookings" : "orders"} WHERE ref = ? AND email = ?`,
    [data.ref, data.email],
  );
  if (!row) return failed("No booking matches that reference and email. Check both and try again.", formData);
  await rememberReference(data.ref, row.access_key);
  refreshPersonalPages();
  redirect(`/${isTrip ? "bookings" : "orders"}/${data.ref}`);
}
