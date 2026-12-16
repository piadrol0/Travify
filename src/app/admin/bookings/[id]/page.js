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
import { BOOKING_STATUSES } from "@/lib/constants";
import { formatDate, formatDateTime, formatPrice, relativeTime } from "@/lib/format";
import { deleteBookingAndReturn, updateBooking } from "../../_actions/bookings";

export const metadata = { title: "Booking" };

export default async function BookingDetailPage({ params, searchParams }) {
  const user = await requireStaff("/admin/bookings");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      destination: { select: { slug: true, title: true } },
      stay: { select: { name: true, code: true } },
      user: { select: { name: true, email: true } },
    },
  });
  if (!booking) notFound();
  const history = await prisma.auditLog.findMany({
    where: { entity: "Booking", entityId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, summary: true, createdAt: true, actor: { select: { name: true } } },
  });

  const telHref = booking.phone ? `tel:${booking.phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <>
      <PageHeader
        title={`Booking ${booking.reference}`}
        subtitle={`${booking.itemTitle} · received ${formatDateTime(booking.createdAt)}`}
        crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/bookings", label: "Bookings" }, { label: booking.reference }]}
        actions={
          <>
            <a href={`mailto:${booking.email}?subject=${encodeURIComponent(`Your Travify booking ${booking.reference}`)}`} className="tv-btn tv-btn-outline">
              Email guest
            </a>
            {isAdmin(user) && (
              <ConfirmAction
                action={deleteBookingAndReturn}
                fields={{ id: booking.id }}
                title={`Delete booking ${booking.reference}?`}
                message="The booking will be permanently removed. Prefer “Cancelled” if you want to keep a record."
                confirmLabel="Delete booking"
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
          <section className={styles.card} aria-labelledby="trip-title">
            <h2 id="trip-title" className={styles.cardTitle}>
              Trip
              <StatusBadge status={booking.status} />
            </h2>
            <dl className={styles.definition}>
              <dt>{booking.stayId ? "Stay" : "Destination"}</dt>
              <dd>
                {booking.destination ? (
                  <Link href={`/destinations/${booking.destination.slug}`} target="_blank" rel="noopener">
                    {booking.itemTitle}
                  </Link>
                ) : (
                  booking.itemTitle
                )}
                {!booking.destination && !booking.stay && <span className={styles.cellSub}> (item since removed)</span>}
              </dd>
              <dt>{booking.stayId ? "Check-in" : "Travel date"}</dt>
              <dd>{formatDate(booking.travelDate)}</dd>
              <dt>Guests</dt>
              <dd>{booking.guests}</dd>
              {booking.nights && (
                <>
                  <dt>Nights</dt>
                  <dd>{booking.nights}</dd>
                </>
              )}
              <dt>Unit price</dt>
              <dd>{booking.unitPrice != null ? `${formatPrice(booking.unitPrice)} ${booking.stayId ? "/ night" : "/ person"}` : "On request"}</dd>
              <dt>Estimated total</dt>
              <dd>
                <strong>{booking.estimatedTotal != null ? formatPrice(booking.estimatedTotal) : "On request"}</strong>
              </dd>
            </dl>
          </section>
          <section className={styles.card} aria-labelledby="guest-title">
            <h2 id="guest-title" className={styles.cardTitle}>
              Guest
            </h2>
            <dl className={styles.definition}>
              <dt>Name</dt>
              <dd>{booking.fullName}</dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${booking.email}`}>{booking.email}</a>
              </dd>
              <dt>Phone</dt>
              <dd>{telHref ? <a href={telHref}>{booking.phone}</a> : "—"}</dd>
              <dt>Account</dt>
              <dd>{booking.user ? `${booking.user.name} (${booking.user.email})` : "Guest booking (no account)"}</dd>
            </dl>
            {booking.message && (
              <>
                <h3 className={styles.cardTitle} style={{ marginTop: 20, fontSize: "0.95rem" }}>
                  Message from the guest
                </h3>
                <p className={styles.message}>{booking.message}</p>
              </>
            )}
          </section>
        </div>
        <div className={styles.stack}>
          <div>
            <h2 className={styles.cardTitle}>Manage booking</h2>
            <AdminForm
              action={updateBooking.bind(null, booking.id)}
              submitLabel="Save changes"
              initial={{ status: booking.status, adminNote: booking.adminNote }}
              fields={[
                {
                  name: "status",
                  label: "Status",
                  type: "select",
                  required: true,
                  span: 2,
                  options: BOOKING_STATUSES,
                  hint: "Signed-in guests are notified when the status changes.",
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
                        {h.actor?.name || "Website visitor"} · {relativeTime(h.createdAt)}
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
