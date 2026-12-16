import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmAction from "@/components/ui/ConfirmAction";
import SubmitButton from "@/components/ui/SubmitButton";
import { ProfileForm, PasswordForm } from "@/components/account/ProfileForms";
import { requireUser, isStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cancelMyBookingAction, markNotificationsReadAction } from "@/app/actions/account";
import { logoutAction } from "@/app/actions/auth";
import { formatDate, formatPrice, relativeTime } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/constants";
import styles from "./account.module.css";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage({ searchParams }) {
  const user = await requireUser("/account");
  const { denied } = await searchParams;
  const [bookings, notifications] = await Promise.all([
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
      },
    }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <>
      <PageHero title={`Hello, ${user.name.split(" ")[0]}`} subtitle="Your bookings, notifications and account settings." crumbs={[{ href: "/", label: "Home" }, { label: "My account" }]} />
      <div className={styles.wrap}>
        {denied && (
          <div className="tv-alert tv-alert-error" role="alert">
            Your account doesn&apos;t have access to the admin area.
          </div>
        )}
        <div className={styles.headerRow}>
          <p className={styles.who}>
            Signed in as <strong>{user.email}</strong> · {ROLE_LABELS[user.role]}
          </p>
          <div className={styles.headerActions}>
            {isStaff(user) && (
              <Link href="/admin" className="tv-btn tv-btn-primary">
                Admin dashboard
              </Link>
            )}
            <Link href="/destinations" className="tv-btn tv-btn-outline">
              Book a new trip
            </Link>
            <form action={logoutAction}>
              <SubmitButton className="tv-btn tv-btn-dark" pendingText="Signing out…">
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>

        <section id="bookings" className={styles.card} aria-labelledby="bookings-title">
          <h2 id="bookings-title">My bookings</h2>
          {bookings.length === 0 ? (
            <div className={styles.empty}>
              <p>You haven&apos;t made any bookings while signed in yet.</p>
              <Link href="/destinations" className="tv-btn tv-btn-dark">
                Explore destinations
              </Link>
            </div>
          ) : (
            <ul className={styles.bookings}>
              {bookings.map((b) => (
                <li key={b.id} className={styles.booking}>
                  <div className={styles.bookingMain}>
                    <span className={styles.ref}>{b.reference}</span>
                    <h3>
                      {b.destination?.slug ? <Link href={`/destinations/${b.destination.slug}`}>{b.itemTitle}</Link> : b.itemTitle}
                    </h3>
                    <p>
                      {formatDate(b.travelDate)} · {b.guests} guest{b.guests > 1 ? "s" : ""}
                      {b.nights ? ` · ${b.nights} night${b.nights > 1 ? "s" : ""}` : ""}
                      {b.estimatedTotal != null ? ` · est. ${formatPrice(b.estimatedTotal)}` : ""}
                    </p>
                    <p className={styles.requested}>Requested {formatDate(b.createdAt)}</p>
                  </div>
                  <div className={styles.bookingSide}>
                    <StatusBadge status={b.status} />
                    {b.status === "PENDING" && (
                      <ConfirmAction
                        action={cancelMyBookingAction}
                        fields={{ bookingId: b.id }}
                        title="Cancel this booking request?"
                        message={`${b.itemTitle} on ${formatDate(b.travelDate)} (${b.reference}) will be cancelled. This cannot be undone.`}
                        confirmLabel="Cancel booking"
                        triggerLabel="Cancel"
                        triggerClassName={`tv-btn tv-btn-outline ${styles.small}`}
                        triggerAriaLabel={`Cancel booking ${b.reference}`}
                      />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="notifications" className={styles.card} aria-labelledby="notif-title">
          <div className={styles.cardHead}>
            <h2 id="notif-title">Notifications</h2>
            {unread > 0 && (
              <form action={markNotificationsReadAction}>
                <SubmitButton className={`tv-btn tv-btn-outline ${styles.small}`} pendingText="Marking…">
                  Mark all as read ({unread})
                </SubmitButton>
              </form>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className={styles.muted}>No notifications yet.</p>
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

        <div className={styles.twoCol}>
          <section className={styles.card} aria-labelledby="profile-title">
            <h2 id="profile-title">Profile</h2>
            <ProfileForm name={user.name} email={user.email} />
          </section>
          <section className={styles.card} aria-labelledby="password-title">
            <h2 id="password-title">Password</h2>
            <PasswordForm />
          </section>
        </div>
      </div>
    </>
  );
}
