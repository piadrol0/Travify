import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, TextField } from "@/components/action-form";
import { Loading } from "@/components/page-header";
import { StatusLabel } from "@/components/status-label";
import { formatDate, formatTimestamp } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { changePassword, deleteAccount, signOut, updateProfile } from "@/server/actions/account";
import { requireUser } from "@/server/auth";
import { bookingTitle, listBookingsFor } from "@/server/bookings";
import { listOrdersFor } from "@/server/orders";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

async function Account() {
  const user = await requireUser("/account");
  const [bookings, orders] = await Promise.all([listBookingsFor(user.id), listOrdersFor(user.id)]);
  return (
    <div className="wrap pb-24 pt-12 sm:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-title break-words">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-3 break-words text-lg text-ink-soft">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {user.role === "admin" && (
            <Link href="/admin" className="btn btn-quiet">
              Open admin
            </Link>
          )}
          <Link href="/notifications" className="btn btn-quiet">
            Notifications
          </Link>
          <form action={signOut}>
            <button type="submit" className="btn btn-quiet">
              Sign out
            </button>
          </form>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-heading">Bookings</h2>
        {bookings.length === 0 ? (
          <Empty text="You haven't booked anything yet." href="/destinations" label="Find a trip" />
        ) : (
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {bookings.map((booking) => (
              <li
                key={booking.ref}
                className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4"
              >
                <div>
                  <h3 className="text-xl">
                    <Link href={`/bookings/${booking.ref}`} className="after:absolute after:inset-0 hover:underline">
                      {bookingTitle(booking)}
                    </Link>
                  </h3>
                  <p className="text-ink-soft">
                    {formatDate(booking.start_date)}, {plural(booking.guests, "person", "people")},{" "}
                    {money(booking.total)}
                  </p>
                </div>
                <StatusLabel status={booking.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14">
        <h2 className="text-heading">Shop orders</h2>
        {orders.length === 0 ? (
          <Empty text="You haven't ordered anything yet." href="/shop" label="Visit the shop" />
        ) : (
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {orders.map((order) => (
              <li key={order.ref} className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                <div>
                  <h3 className="text-xl">
                    <Link href={`/orders/${order.ref}`} className="after:absolute after:inset-0 hover:underline">
                      Order {order.ref}
                    </Link>
                  </h3>
                  <p className="text-ink-soft">
                    {formatTimestamp(order.created_at)},{" "}
                    {plural(
                      order.items.reduce((sum, item) => sum + item.quantity, 0),
                      "item",
                    )}
                    , {money(order.total)}
                  </p>
                </div>
                <StatusLabel status={order.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-16">
        <h2 className="text-heading">Settings</h2>
        <div className="mt-6 grid gap-12 md:grid-cols-2">
          <div>
            <h3 className="mb-4 text-2xl">Name</h3>
            <ActionForm
              action={updateProfile}
              submitLabel="Save name"
              pendingLabel="Saving…"
              buttonClassName="btn btn-quiet"
            >
              <TextField label="Full name" name="name" autoComplete="name" defaultValue={user.name} required />
            </ActionForm>
          </div>
          <div>
            <h3 className="mb-4 text-2xl">Password</h3>
            <ActionForm
              action={changePassword}
              submitLabel="Change password"
              pendingLabel="Changing…"
              buttonClassName="btn btn-quiet"
            >
              <TextField
                label="Current password"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
              />
              <TextField
                label="New password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                hint="At least 10 characters."
                required
              />
            </ActionForm>
          </div>
        </div>
        <details className="mt-12 rounded-2xl border border-line p-6">
          <summary className="font-display text-2xl font-semibold">Delete account</summary>
          <p className="mb-5 mt-3 max-w-[60ch]">
            This removes your account, notifications and sign-in for good. Bookings and orders you have already made
            stay with us so we can honour them. Cancel them first if you don&apos;t want them.
          </p>
          <div className="max-w-md">
            <ActionForm
              action={deleteAccount}
              submitLabel="Delete my account"
              pendingLabel="Deleting…"
              buttonClassName="btn bg-alert text-white hover:bg-ink"
            >
              <TextField
                label="Your password"
                name="confirmPassword"
                type="password"
                autoComplete="current-password"
                required
              />
            </ActionForm>
          </div>
        </details>
      </section>
    </div>
  );
}

function Empty({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-foam p-6">
      <p>{text}</p>
      <Link href={href} className="btn btn-primary">
        {label}
      </Link>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<Loading label="Loading your account…" />}>
      <Account />
    </Suspense>
  );
}
