import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Loading } from "@/components/page-header";
import { StatusLabel } from "@/components/status-label";
import { formatDate, formatTimestamp } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { topics } from "@/lib/topics";
import { completeOrder, decideBooking, toggleMessage } from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth";
import { bookingTitle, type Booking } from "@/server/bookings";
import { query } from "@/server/db";
import { listAllOrders } from "@/server/orders";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Message = {
  id: number;
  name: string;
  email: string;
  topic: string;
  body: string;
  handled: number;
  created_at: number;
};

const small = "btn btn-quiet min-h-11 px-4";

async function Admin() {
  await requireAdmin();
  const [bookings, orders, messages, subscribers] = await Promise.all([
    query<Booking>("SELECT * FROM bookings ORDER BY (status = 'requested') DESC, created_at DESC LIMIT 200"),
    listAllOrders(),
    query<Message>("SELECT * FROM messages ORDER BY handled, id DESC LIMIT 200"),
    query<{ email: string; created_at: number }>("SELECT * FROM subscribers ORDER BY created_at DESC LIMIT 500"),
  ]);

  return (
    <div className="wrap pb-24 pt-12 sm:pt-20">
      <h1 className="text-title">Admin</h1>
      <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <a href="#bookings" className="link">
          {plural(bookings.length, "booking")}
        </a>
        <a href="#orders" className="link">
          {plural(orders.length, "order")}
        </a>
        <a href="#messages" className="link">
          {plural(messages.length, "message")}
        </a>
        <a href="#subscribers" className="link">
          {plural(subscribers.length, "subscriber")}
        </a>
      </nav>

      <Group id="bookings" title="Bookings" empty="No bookings yet.">
        {bookings.map((b) => (
          <li key={b.ref} className="grid gap-4 py-5 md:grid-cols-[1fr_auto]">
            <div className="min-w-0 break-words">
              <h3 className="flex flex-wrap items-center gap-3 text-xl">
                {bookingTitle(b)} <StatusLabel status={b.status} />
              </h3>
              <p>
                {formatDate(b.start_date)} to {formatDate(b.end_date)}, {plural(b.guests, "person", "people")}
                {b.units > 0 && `, ${plural(b.units, "room")}`}, {money(b.total)}
              </p>
              <Contact name={b.name} email={b.email} extra={b.phone} />
              {b.note && <p className="mt-1">Note: {b.note}</p>}
              <p className="mt-1 text-sm text-ink-soft">
                {b.ref}, received {formatTimestamp(b.created_at)}
              </p>
            </div>
            {b.status === "requested" && (
              <form action={decideBooking} className="flex flex-wrap items-start gap-2">
                <input type="hidden" name="ref" value={b.ref} />
                <button name="status" value="confirmed" className="btn btn-primary min-h-11 px-4">
                  Confirm<span className="sr-only"> {b.ref}</span>
                </button>
                <button name="status" value="declined" className={small}>
                  Decline<span className="sr-only"> {b.ref}</span>
                </button>
              </form>
            )}
          </li>
        ))}
      </Group>

      <Group id="orders" title="Shop orders" empty="No orders yet.">
        {orders.map((o) => (
          <li key={o.ref} className="grid gap-4 py-5 md:grid-cols-[1fr_auto]">
            <div className="min-w-0 break-words">
              <h3 className="flex flex-wrap items-center gap-3 text-xl">
                {o.ref} <StatusLabel status={o.status} />
              </h3>
              <p>
                {o.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}. {money(o.total)}
              </p>
              <Contact name={o.name} email={o.email} extra={o.address} />
              <p className="mt-1 text-sm text-ink-soft">Received {formatTimestamp(o.created_at)}</p>
            </div>
            {o.status === "received" && (
              <form action={completeOrder}>
                <input type="hidden" name="ref" value={o.ref} />
                <button className={small}>
                  Mark as sent<span className="sr-only"> {o.ref}</span>
                </button>
              </form>
            )}
          </li>
        ))}
      </Group>

      <Group id="messages" title="Messages" empty="No messages yet.">
        {messages.map((m) => (
          <li key={m.id} className={`grid gap-4 py-5 md:grid-cols-[1fr_auto] ${m.handled ? "text-ink-soft" : ""}`}>
            <div className="min-w-0 break-words">
              <h3 className="text-xl">{topics[m.topic as keyof typeof topics] ?? m.topic}</h3>
              <p className="mt-1 max-w-[75ch] whitespace-pre-line">{m.body}</p>
              <Contact name={m.name} email={m.email} />
              <p className="mt-1 text-sm text-ink-soft">{formatTimestamp(m.created_at)}</p>
            </div>
            <form action={toggleMessage}>
              <input type="hidden" name="id" value={m.id} />
              <button className={small}>{m.handled ? "Reopen" : "Mark as answered"}</button>
            </form>
          </li>
        ))}
      </Group>

      <Group id="subscribers" title="Newsletter subscribers" empty="No subscribers yet.">
        {subscribers.map((s) => (
          <li key={s.email} className="flex flex-wrap justify-between gap-4 py-3">
            <span className="break-all">{s.email}</span>
            <span className="text-ink-soft">{formatTimestamp(s.created_at)}</span>
          </li>
        ))}
      </Group>
    </div>
  );
}

function Contact({ name, email, extra }: { name: string; email: string; extra?: string }) {
  return (
    <p className="mt-1">
      {name},{" "}
      <a href={`mailto:${email}`} className="link">
        {email}
      </a>
      {extra && `, ${extra}`}
    </p>
  );
}

function Group({ id, title, empty, children }: { id: string; title: string; empty: string; children: ReactNode[] }) {
  return (
    <section id={id} className="mt-14">
      <h2 className="text-heading">{title}</h2>
      {children.length ? (
        <ul className="mt-4 divide-y divide-line border-y border-line">{children}</ul>
      ) : (
        <p className="mt-3 text-ink-soft">{empty}</p>
      )}
    </section>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Admin />
    </Suspense>
  );
}
