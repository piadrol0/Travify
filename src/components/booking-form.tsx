"use client";

import { useState, type ChangeEvent } from "react";
import { createBooking } from "@/server/actions/bookings";
import { addDays, describeMonths, formatDate, isISODate, monthNames, nightsBetween } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { MAX_NIGHTS, MAX_TRIP_GUESTS } from "@/lib/limits";
import { ActionForm, SelectField, TextArea, TextField } from "./action-form";

type Item =
  | { kind: "trip"; slug: string; price: number; nights: number; bestMonths: number[] }
  | { kind: "stay"; slug: string; price: number; units: number; sleeps: number };

type Props = {
  item: Item;
  earliest: string;
  latest: string;
  person?: { name: string; email: string };
};

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

export function BookingForm({ item, earliest, latest, person }: Props) {
  const [choice, setChoice] = useState({ start: "", end: "", guests: 2, units: 1 });
  const track = (event: ChangeEvent<HTMLFormElement>) => {
    const { name, value } = event.target as unknown as HTMLInputElement;
    if (name === "start" || name === "end") setChoice((c) => ({ ...c, [name]: value }));
    if (name === "guests" || name === "units") setChoice((c) => ({ ...c, [name]: Number(value) }));
  };

  const started = isISODate(choice.start);
  const month = started ? Number(choice.start.slice(5, 7)) : 0;
  const offSeason = item.kind === "trip" && month > 0 && !item.bestMonths.includes(month);
  const nights =
    item.kind === "trip" ? item.nights : started && isISODate(choice.end) ? nightsBetween(choice.start, choice.end) : 0;
  const validStay = nights > 0 && nights <= MAX_NIGHTS;
  const total = item.kind === "trip" ? item.price * choice.guests : validStay ? item.price * nights * choice.units : 0;

  return (
    <div onChange={track as never} className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
      <ActionForm
        action={createBooking}
        submitLabel="Request booking"
        pendingLabel="Sending request…"
        className="space-y-6"
      >
        <input type="hidden" name="item" value={item.slug} />
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl font-semibold">Your dates</legend>
          <TextField
            label={item.kind === "trip" ? "Start date" : "Check-in"}
            name="start"
            type="date"
            min={earliest}
            max={latest}
            required
          />
          {item.kind === "stay" && (
            <TextField label="Check-out" name="end" type="date" min={addDays(earliest, 1)} required />
          )}
          {item.kind === "stay" && (
            <SelectField label="Rooms" name="units" defaultValue="1">
              {numbers(item.units).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </SelectField>
          )}
          <SelectField label={item.kind === "trip" ? "Travelers" : "Guests"} name="guests" defaultValue="2">
            {numbers(item.kind === "trip" ? MAX_TRIP_GUESTS : item.units * item.sleeps).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </SelectField>
        </fieldset>
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl font-semibold">Your details</legend>
          <TextField label="Full name" name="name" autoComplete="name" defaultValue={person?.name} required />
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={person?.email}
            required
          />
          <TextField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
          <div className="sm:col-span-2">
            <TextArea
              label="Anything we should know? (optional)"
              name="note"
              hint="For example diet, mobility, or a birthday during the trip."
            />
          </div>
        </fieldset>
      </ActionForm>

      <aside aria-label="Summary" className="rounded-2xl bg-foam p-6 sm:p-8 lg:sticky lg:top-6">
        <h2 className="text-2xl">Summary</h2>
        <div aria-live="polite">
          <dl className="mt-4 space-y-3">
            <div className="flex justify-between gap-4">
              <dt>Dates</dt>
              <dd className="text-right font-semibold">
                {started && nights > 0 ? (
                  <>
                    {formatDate(choice.start)}
                    <br />
                    to {formatDate(addDays(choice.start, nights))}
                  </>
                ) : (
                  "Not chosen yet"
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{item.kind === "trip" ? "Travelers" : "Rooms"}</dt>
              <dd className="font-semibold">{item.kind === "trip" ? choice.guests : choice.units}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Price</dt>
              <dd className="text-right font-semibold">
                {money(item.price)} {item.kind === "trip" ? "per person" : "per night"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
              <dt className="font-semibold">Total{nights > 0 && `, ${plural(nights, "night")}`}</dt>
              <dd className="font-display text-3xl font-semibold">{total > 0 ? money(total) : "–"}</dd>
            </div>
          </dl>
          {offSeason && item.kind === "trip" && (
            <p className="mt-5 rounded-lg bg-sand p-4">
              {monthNames[month - 1]} is outside the best months for this trip, which are{" "}
              {describeMonths(item.bestMonths)}. You can still send your request.
            </p>
          )}
        </div>
        <p className="mt-5 text-sm text-ink-soft">
          You don&apos;t pay now. We check your dates, confirm, and then arrange payment with you.
        </p>
      </aside>
    </div>
  );
}
