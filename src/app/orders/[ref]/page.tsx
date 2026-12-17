import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { Loading } from "@/components/page-header";
import { StatusLabel } from "@/components/status-label";
import { money } from "@/lib/format";
import { cancelOrder } from "@/server/actions/bookings";
import { getOrder } from "@/server/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

type Props = { params: Promise<{ ref: string }> };

const next = {
  received: "Thank you. We'll contact you to arrange payment and delivery.",
  completed: "Your order is on its way.",
  cancelled: "This order is cancelled. There is nothing more to do.",
};

async function Details({ params }: Props) {
  const order = await getOrder((await params).ref);
  if (!order) redirect("/bookings");
  return (
    <div className="wrap pb-24 pt-12 sm:pt-20">
      <StatusLabel status={order.status} />
      <h1 className="mt-4 text-title">Order {order.ref}</h1>
      <p className="mt-5 max-w-[55ch] text-xl text-ink-soft">{next[order.status]}</p>
      <div className="mt-10 max-w-2xl rounded-2xl bg-foam p-6 sm:p-8">
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.slug} className="flex justify-between gap-4 py-3">
              <span>
                {item.quantity} × {item.name}
              </span>
              <span className="font-semibold">{money(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t-2 border-ink pt-4 text-xl font-semibold">
          <span>Total</span>
          <span>{money(order.total)}</span>
        </p>
        <h2 className="mt-8 text-xl">Delivery</h2>
        <p className="mt-1 whitespace-pre-line break-words">
          {order.name}
          {"\n"}
          {order.address}
          {"\n"}
          {order.email}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn btn-quiet">
          Back to the shop
        </Link>
        <Link href="/contact?topic=order" className="btn btn-quiet">
          Ask a question
        </Link>
        {order.status === "received" && (
          <ConfirmButton
            action={cancelOrder}
            name="ref"
            value={order.ref}
            label="Cancel order"
            question="Cancel this order?"
            explanation="We'll stop preparing it. You can order again at any time."
            keepLabel="Keep order"
          />
        )}
      </div>
    </div>
  );
}

export default function OrderPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading label="Loading your order…" />}>
      <Details params={params} />
    </Suspense>
  );
}
