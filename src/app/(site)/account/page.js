import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmAction from "@/components/ui/ConfirmAction";
import SubmitButton from "@/components/ui/SubmitButton";
import Ticket from "@/components/ui/Ticket";
import { ProfileForm, PasswordForm } from "@/components/account/ProfileForms";
import { requireUser, isStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cancelMyBookingAction, markNotificationsReadAction } from "@/app/actions/account";
import { cancelMyOrderAction } from "@/app/actions/shop";
import { logoutAction } from "@/app/actions/auth";
import { formatDate, formatPrice, relativeTime } from "@/lib/format";
import { ORDER_STATUS_LABELS, ROLE_LABELS } from "@/lib/constants";
import styles from "./account.module.css";

export const metadata = { title: "My account", robots: { index: false } };

const SECTIONS = [
  { id: "bookings", label: "Bookings" },
  { id: "orders", label: "Shop orders" },
  { id: "notifications", label: "Notifications" },
  { id: "profile", label: "Profile" },
  { id: "security", label: "Password" },
];

export default async function AccountPage({ searchParams }) {
  const user = await requireUser("/account");
  const { denied } = await searchParams;
  const [bookings, orders, notifications] = await Promise.all([
    prisma.booking.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        reference: true,
        itemTitle: true,
        travelDate: true,
        guests: true,
        nights: true,
        status: true,
        estimatedTotal: true,
        createdAt: true,
        destination: { select: { slug: true } },
        stay: { select: { slug: true } },
      },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, reference: true, status: true, subtotal: true, createdAt: true, items: { select: { name: true, quantity: true } } },
    }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const unread = notifications.filter((n) => !n.readAt).length;
  const upcoming = bookings.filter((b) => b.status !== "CANCELLED" && b.travelDate >= new Date(new Date().toISOString().slice(0, 10))).length;

  return (
    <>
      <PageHero
        title={`Hello, ${user.name.split(" ")[0]}`}
        subtitle={upcoming ? `You have ${upcoming} upcoming ${upcoming === 1 ? "trip" : "trips"} with Travify.` : "Your bookings, shop orders, notifications and account settings."}
        crumbs={[{ href: "/", label: "Home" }, { label: "My account" }]}
      />
      <div className={`tv-container ${styles.layout}`}>
        <aside className={styles.side}>
          <div className={styles.who}>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className={styles.role}>{ROLE_LABELS[user.role]}</span>
          </div>
          <nav aria-label="Account sections">
            <ul className={styles.sideNav}>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>
                    {s.label}
                    {s.id === "notifications" && unread > 0 && <span className={styles.count}>{unread}</span>}
                    {s.id === "bookings" && bookings.length > 0 && <span className={styles.countMuted}>{bookings.length}</span>}
                    {s.id === "orders" && orders.length > 0 && <span className={styles.countMuted}>{orders.length}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.sideActions}>
            {isStaff(user) && (
              <Link href="/admin" className="tv-btn tv-btn-primary tv-btn-sm">
                Admin dashboard
              </Link>
            )}
            <form action={logoutAction}>
              <SubmitButton className="tv-btn tv-btn-secondary tv-btn-sm tv-btn-block" pendingText="Signing out…">
                Sign out
              </SubmitButton>
            </form>
          </div>
        </aside>

        <div className={styles.content}>
          {denied && (
            <div className="tv-alert tv-alert-error" role="alert">
              Your account doesn&apos;t have access to the admin area.
            </div>
          )}

          <section id="bookings" className={styles.section} aria-labelledby="bookings-title">
            <div className={styles.sectionHead}>
              <h2 id="bookings-title">My bookings</h2>
              <Link href="/destinations" className="tv-btn tv-btn-secondary tv-btn-sm">
                Book a new trip
              </Link>
            </div>
            {bookings.length === 0 ? (
              <div className={styles.empty}>
                <p>You haven&apos;t booked anything while signed in yet. Your requests will appear here as boarding passes you can track.</p>
                <Link href="/destinations" className="tv-btn tv-btn-primary">
                  Explore destinations
                </Link>
              </div>
            ) : (
              <ul className={styles.tickets}>
                {bookings.map((b) => {
                  const href = b.destination?.slug ? `/destinations/${b.destination.slug}` : b.stay?.slug ? `/stays/${b.stay.slug}` : null;
                  return (
                    <li key={b.id}>
                      <Ticket
                        headerRight={`Requested ${formatDate(b.createdAt)}`}
                        title={href ? <Link href={href}>{b.itemTitle}</Link> : b.itemTitle}
                        fields={[
                          { label: b.nights ? "Check-in" : "Travel date", value: formatDate(b.travelDate) },
                          { label: "Guests", value: b.guests },
                          ...(b.nights ? [{ label: "Nights", value: b.nights }] : []),
                          ...(b.estimatedTotal != null ? [{ label: "Estimated total", value: formatPrice(b.estimatedTotal) }] : []),
                        ]}
                        stub={
                          <>
                            <span className={styles.ref}>
                              <small>Reference</small>
                              <strong>{b.reference}</strong>
                            </span>
                            <span className={styles.stubRow}>
                              <StatusBadge status={b.status} />
                              {b.status === "PENDING" && (
                                <ConfirmAction
                                  action={cancelMyBookingAction}
                                  fields={{ bookingId: b.id }}
                                  title="Cancel this booking request?"
                                  message={`${b.itemTitle} on ${formatDate(b.travelDate)} (${b.reference}) will be cancelled. This cannot be undone.`}
                                  confirmLabel="Cancel booking"
                                  triggerLabel="Cancel"
                                  triggerClassName="tv-btn tv-btn-danger-outline tv-btn-sm"
                                  triggerAriaLabel={`Cancel booking ${b.reference}`}
                                />
                              )}
                            </span>
                          </>
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section id="orders" className={styles.section} aria-labelledby="orders-title">
            <div className={styles.sectionHead}>
              <h2 id="orders-title">My shop orders</h2>
              <Link href="/shop" className="tv-btn tv-btn-secondary tv-btn-sm">
                Visit the shop
              </Link>
            </div>
            {orders.length === 0 ? (
              <div className={styles.empty}>
                <p>You haven&apos;t ordered from the shop while signed in yet. Orders you place will appear here with their status.</p>
                <Link href="/shop" className="tv-btn tv-btn-primary">
                  Browse travel gear
                </Link>
              </div>
            ) : (
              <ul className={styles.tickets}>
                {orders.map((o) => {
                  const count = o.items.reduce((n, i) => n + i.quantity, 0);
                  return (
                    <li key={o.id}>
                      <Ticket
                        headerRight={`Ordered ${formatDate(o.createdAt)}`}
                        title={<Link href={`/orders/${o.reference}`}>{o.items.map((i) => i.name).join(", ")}</Link>}
                        fields={[
                          { label: "Items", value: count },
                          { label: "Items total", value: formatPrice(o.subtotal) },
                        ]}
                        stub={
                          <>
                            <span className={styles.ref}>
                              <small>Reference</small>
                              <strong>{o.reference}</strong>
                            </span>
                            <span className={styles.stubRow}>
                              <StatusBadge status={o.status} label={ORDER_STATUS_LABELS[o.status]} />
                              {o.status === "PENDING" && (
                                <ConfirmAction
                                  action={cancelMyOrderAction}
                                  fields={{ id: o.id }}
                                  title="Cancel this order?"
                                  message={`${o.reference} will be cancelled. This cannot be undone.`}
                                  confirmLabel="Cancel order"
                                  triggerLabel="Cancel"
                                  triggerClassName="tv-btn tv-btn-danger-outline tv-btn-sm"
                                  triggerAriaLabel={`Cancel order ${o.reference}`}
                                />
                              )}
                            </span>
                          </>
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section id="notifications" className={styles.section} aria-labelledby="notif-title">
            <div className={styles.sectionHead}>
              <h2 id="notif-title">Notifications</h2>
              {unread > 0 && (
                <form action={markNotificationsReadAction}>
                  <SubmitButton className="tv-btn tv-btn-secondary tv-btn-sm" pendingText="Marking…">
                    Mark all as read ({unread})
                  </SubmitButton>
                </form>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className={styles.muted}>No notifications yet. Booking updates will appear here.</p>
            ) : (
              <ul className={styles.notifs}>
                {notifications.map((n) => (
                  <li key={n.id} className={n.readAt ? "" : styles.unread}>
                    <strong>{n.title}</strong>
                    <span>{n.body}</span>
                    <time dateTime={n.createdAt.toISOString()}>{relativeTime(n.createdAt)}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="profile" className={styles.section} aria-labelledby="profile-title">
            <div className={styles.sectionHead}>
              <h2 id="profile-title">Profile</h2>
            </div>
            <ProfileForm name={user.name} email={user.email} />
          </section>

          <section id="security" className={styles.section} aria-labelledby="password-title">
            <div className={styles.sectionHead}>
              <h2 id="password-title">Password</h2>
            </div>
            <PasswordForm />
          </section>
        </div>
      </div>
    </>
  );
}
