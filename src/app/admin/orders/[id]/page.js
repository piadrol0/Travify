import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import Notice from "@/components/admin/Notice";
import ConfirmAction from "@/components/ui/ConfirmAction";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime, formatPrice, relativeTime } from "@/lib/format";
import { deleteOrderAndReturn, updateOrder } from "../../_actions/orders";

export const metadata = { title: "Order" };

export default async function OrderDetailPage({ params, searchParams }) {
  const user = await requireStaff("/admin/orders");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { orderBy: { id: "asc" }, include: { product: { select: { id: true } } } },
      user: { select: { name: true, email: true } },
    },
  });
  if (!order) notFound();
  const history = await prisma.auditLog.findMany({
    where: { entity: "Order", entityId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, summary: true, createdAt: true, actor: { select: { name: true } } },
  });
  const telHref = order.phone ? `tel:${order.phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <>
      <PageHeader
        title={`Order ${order.reference}`}
        subtitle={`${formatPrice(order.subtotal)}, placed ${formatDateTime(order.createdAt)}`}
        crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/orders", label: "Orders" }, { label: order.reference }]}
        actions={
          <>
            <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Your Travify order ${order.reference}`)}`} className="tv-btn tv-btn-outline">
              Email customer
            </a>
            {isAdmin(user) && (
              <ConfirmAction
                action={deleteOrderAndReturn}
                fields={{ id: order.id }}
                title={`Delete order ${order.reference}?`}
                message="The order will be permanently removed. Prefer “Cancelled” if you want to keep a record."
                confirmLabel="Delete order"
                triggerLabel="Delete"
                triggerClassName="tv-btn tv-btn-outline"
              />
            )}
          </>
        }
      />
      <Notice notice={sp.notice} />
      <div className={styles.grid3}>
        <div className={styles.stack}>
          <section className={styles.card} aria-labelledby="items-title">
            <h2 id="items-title" className={styles.cardTitle}>
              Items
              <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
            </h2>
            <dl className={styles.definition}>
              {order.items.map((i) => (
                <div key={i.id} className={styles.definitionRow}>
                  <dt>
                    {i.product ? <Link href={`/admin/products/${i.product.id}`}>{i.name}</Link> : i.name}
                    {!i.product && <span className={styles.cellSub}> (product since removed)</span>}
                  </dt>
                  <dd>
                    {i.quantity} × {formatPrice(i.unitPrice)} = {formatPrice(i.quantity * i.unitPrice)}
                  </dd>
                </div>
              ))}
              <div className={styles.definitionRow}>
                <dt>Items total</dt>
                <dd>
                  <strong>{formatPrice(order.subtotal)}</strong>
                </dd>
              </div>
            </dl>
          </section>
          <section className={styles.card} aria-labelledby="customer-title">
            <h2 id="customer-title" className={styles.cardTitle}>
              Customer
            </h2>
            <dl className={styles.definition}>
              <dt>Name</dt>
              <dd>{order.fullName}</dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${order.email}`}>{order.email}</a>
              </dd>
              <dt>Phone</dt>
              <dd>{telHref ? <a href={telHref}>{order.phone}</a> : "—"}</dd>
              <dt>Account</dt>
              <dd>{order.user ? `${order.user.name} (${order.user.email})` : "Guest order (no account)"}</dd>
              <dt>Delivery address</dt>
              <dd className={styles.preLine}>{order.address}</dd>
            </dl>
            {order.note && (
              <>
                <h3 className={`${styles.cardTitle} ${styles.subTitle}`}>Note from the customer</h3>
                <p className={styles.message}>{order.note}</p>
              </>
            )}
          </section>
        </div>
        <div className={styles.stack}>
          <div>
            <h2 className={styles.cardTitle}>Manage order</h2>
            <AdminForm
              action={updateOrder.bind(null, order.id)}
              submitLabel="Save changes"
              initial={{ status: order.status, adminNote: order.adminNote }}
              fields={[
                {
                  name: "status",
                  label: "Status",
                  type: "select",
                  required: true,
                  span: 2,
                  options: ORDER_STATUSES,
                  hint: "Signed-in customers are notified when the status changes.",
                },
                { name: "adminNote", label: "Internal note", type: "textarea", rows: 4, span: 2, maxLength: 2000, hint: "Only visible to the Travify team." },
              ]}
            />
          </div>
          <section className={styles.card} aria-labelledby="history-title">
            <h2 id="history-title" className={styles.cardTitle}>
              History
            </h2>
            {history.length === 0 ? (
              <p className={styles.subtitle}>No history yet.</p>
            ) : (
              <ul className={styles.activity}>
                {history.map((h) => (
                  <li key={h.id}>
                    <span className={styles.dot} aria-hidden="true" />
                    <span className={styles.activityText}>
                      <span>{h.summary}</span>
                      <small>
                        {h.actor?.name || "Website visitor"}, {relativeTime(h.createdAt)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
