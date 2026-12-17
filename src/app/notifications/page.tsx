import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageHeader } from "@/components/page-header";
import { formatTimestamp } from "@/lib/dates";
import { markNotificationsRead } from "@/server/actions/account";
import { getUser } from "@/server/auth";
import { listNotifications } from "@/server/notifications";

export const metadata: Metadata = {
  title: "Notifications",
  description: "News about your Travify bookings and orders.",
};

async function Notifications() {
  const user = await getUser();
  if (!user) {
    return (
      <div className="wrap">
        <div className="rounded-2xl bg-foam p-7 sm:p-10">
          <p className="max-w-[55ch] text-lg">
            Sign in to see news about your bookings and orders. If you booked without an account, you can open your
            booking with its reference.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/login?next=/notifications" className="btn btn-primary">
              Sign in
            </Link>
            <Link href="/bookings" className="btn btn-quiet">
              Find a booking
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const notifications = await listNotifications(user.id);
  const unread = notifications.some((item) => !item.read);
  return (
    <div className="wrap max-w-4xl">
      {unread && (
        <form action={markNotificationsRead} className="mb-6">
          <button type="submit" className="btn btn-quiet">
            Mark all as read
          </button>
        </form>
      )}
      <ul className="divide-y divide-line border-y border-line">
        {notifications.map((item) => (
          <li key={item.id} className="relative py-5">
            <h2 className="flex flex-wrap items-center gap-3 text-xl">
              <Link href={item.href} className="after:absolute after:inset-0 hover:underline">
                {item.title}
              </Link>
              {!item.read && <span className="rounded-full bg-buoy px-2.5 py-0.5 font-sans text-sm">New</span>}
            </h2>
            <p className="mt-1 max-w-[65ch]">{item.body}</p>
            <p className="mt-1 text-sm text-ink-soft">{formatTimestamp(item.created_at)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Notifications" />
      <Suspense fallback={<Loading label="Loading notifications…" />}>
        <Notifications />
      </Suspense>
    </div>
  );
}
