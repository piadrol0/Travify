import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import PageHero from "@/components/site/PageHero";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmAction from "@/components/ui/ConfirmAction";
import CartSync from "@/components/shop/CartSync";
import styles from "@/components/shop/Shop.module.css";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/auth";
import { ORDERS_COOKIE } from "@/lib/cart";
import { cancelMyOrderAction } from "@/app/actions/shop";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata = { title: "Your order", robots: { index: false } };

const NEXT_STEP = {
  PENDING: "We are checking stock and delivery. You will hear from us by email within one working day.",
  CONFIRMED: "Your order is confirmed. We will send it as soon as payment arrives.",
  SHIPPED: "Your order is on its way.",
  CANCELLED: "This order was cancelled. Nothing was charged.",
};

/**
 * Order confirmation and status. Visible to the traveller who placed it (signed in, or from the
 * same browser for guests) and to staff. Anyone else gets a 404 so references can't be probed.
 */
export default async function OrderPage({ params, searchParams }) {
  const { reference: raw } = await params;
  const { placed } = await searchParams;
  const reference = String(raw || "").toUpperCase();
  if (!/^ORD-[2-9A-HJ-NP-Z]{6}$/.test(reference)) notFound();

  const [order, user, store] = await Promise.all([
    prisma.order.findUnique({
      where: { reference },
      include: { items: { orderBy: { id: "asc" }, include: { product: { select: { slug: true, published: true } } } } },
    }),
    getCurrentUser(),
    cookies(),
  ]);
  if (!order) notFound();
  const fromThisBrowser = (store.get(ORDERS_COOKIE)?.value || "").split(".").includes(reference);
  const isOwner = Boolean(user && order.userId === user.id);
  if (!isOwner && !fromThisBrowser && !isStaff(user)) notFound();

  return (
    <>
      <PageHero
        title={placed ? "Thank you for your order" : `Order ${order.reference}`}
        subtitle={placed ? `Your reference is ${order.reference}. We have saved your order request; nothing has been charged.` : undefined}
        crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: order.reference }]}
      />
      {placed && <CartSync count={0} scrollTop />}
      <div className={`tv-container ${styles.orderWrap}`}>
        <p className={`tv-alert ${order.status === "CANCELLED" ? "tv-alert-warning" : "tv-alert-info"}`}>{NEXT_STEP[order.status]}</p>

        <dl className={styles.orderMeta}>
          <div>
            <dt>Reference</dt>
            <dd>{order.reference}</dd>
          </div>
          <div>
            <dt>Placed</dt>
            <dd>{formatDate(order.createdAt)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
            </dd>
          </div>
        </dl>

        <section aria-labelledby="order-items">
          <h2 id="order-items" className={styles.orderSectionTitle}>
            Items
          </h2>
          <ul className={styles.lines}>
            {order.items.map((i) => (
              <li key={i.id} className={`${styles.line} ${styles.orderLine}`}>
                <div>
                  <h3 className={styles.lineName}>
                    {i.product?.published ? <Link href={`/shop/${i.product.slug}`}>{i.name}</Link> : i.name}
                  </h3>
                  <p className={styles.lineMeta}>
                    {i.quantity} × {formatPrice(i.unitPrice)}
                  </p>
                </div>
                <p className={styles.lineTotal}>{formatPrice(i.unitPrice * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className={styles.totals}>
            <div className={styles.grand}>
              <dt>Items total</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>Confirmed by email</dd>
            </div>
          </dl>
        </section>

        <section className={styles.orderSection} aria-labelledby="order-delivery">
          <h2 id="order-delivery">Delivery and contact</h2>
          <p className={styles.address}>
            {order.fullName}
            {"\n"}
            {order.address}
          </p>
          <p className={styles.address}>
            {order.email}
            {order.phone ? `\n${order.phone}` : ""}
          </p>
          {order.note && <p className={styles.address}>Note: {order.note}</p>}
        </section>

        <div className={styles.orderActions}>
          <Link href="/shop" className="tv-btn tv-btn-primary">
            Continue shopping
          </Link>
          {user && (
            <Link href="/account#orders" className="tv-btn tv-btn-secondary">
              My orders
            </Link>
          )}
          <Link href={`/contact?topic=order&reference=${order.reference}`} className="tv-btn tv-btn-secondary">
            Ask about this order
          </Link>
          {isOwner && order.status === "PENDING" && (
            <ConfirmAction
              action={cancelMyOrderAction}
              fields={{ id: order.id }}
              title="Cancel this order?"
              message={`${order.reference} will be cancelled. This cannot be undone.`}
              confirmLabel="Cancel order"
              triggerLabel="Cancel order"
              triggerClassName="tv-btn tv-btn-danger-outline"
            />
          )}
        </div>
      </div>
    </>
  );
}
