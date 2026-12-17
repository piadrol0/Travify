import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, TextField } from "@/components/action-form";
import { PageHeader } from "@/components/page-header";
import { findBooking } from "@/server/actions/bookings";

export const metadata: Metadata = {
  title: "Find a booking",
  description: "Open a Travify booking or shop order with its reference and your email address.",
};

export default function FindBookingPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Find a booking">
        Enter your reference and the email address you used. This works for trips, stays and shop orders.
      </PageHeader>
      <div className="wrap">
        <div className="max-w-md">
          <ActionForm action={findBooking} submitLabel="Find booking" pendingLabel="Looking…">
            <TextField
              label="Reference"
              name="ref"
              hint="Nine characters, like T7KQ2M9XD."
              autoComplete="off"
              autoCapitalize="characters"
              required
            />
            <TextField label="Email" name="email" type="email" autoComplete="email" required />
          </ActionForm>
          <p className="mt-8">
            Did you book while signed in? Everything is on{" "}
            <Link href="/account" className="link">
              your account page
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
