import Link from "next/link";
import { MdEventNote, MdPendingActions, MdAttachMoney, MdMarkEmailRead } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import BookingsChart from "@/components/admin/BookingsChart";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/admin";
import { BOOKING_STATUSES } from "@/lib/constants";
import { formatDate, formatNumber, formatPrice, relativeTime } from "@/lib/format";

export const metadata = { title: "Dashboard" };

const STATUS_COLORS = { PENDING: "#e5a823", CONFIRMED: "#3b82f6", COMPLETED: "#25b697", CANCELLED: "#e56363" };

function trend(current, previous) {
  if (!previous) return current ? "New activity this month" : "No bookings in the previous 30 days";
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}% vs previous 30 days`;
}

export default async function DashboardPage({ searchParams }) {
  const user = await requireStaff("/admin");
  const { denied } = await searchParams;
  const data = await getDashboardData();
  const { bookings } = data;
  const maxTop = Math.max(1, ...data.topItems.map((t) => t.count));

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        subtitle="Here's what's happening with Travify."
        actions={
          <>
            <Link href="/admin/bookings?status=pending" className="tv-btn tv-btn-primary">
              Review pending bookings
            </Link>
            <Link href="/admin/destinations/new" className="tv-btn tv-btn-outline">
              Add destination
            </Link>
          </>
        }
      />
      {user.role === "ADMIN" && data.openResets.length > 0 && (
        <div className={styles.callout} role="status">
          <div>
            <p>
              <strong>
                {data.openResets.length} password reset {data.openResets.length === 1 ? "request" : "requests"}
              </strong>{" "}
              waiting for a reset link.
            </p>
            <ul>
              {data.openResets.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/users/${r.user.id}`}>{r.user.name}</Link> ({r.user.email}), {relativeTime(r.createdAt)}
                </li>
              ))}
            </ul>
          </div>
          <Link href="/admin/users?reset=open" className="tv-btn tv-btn-secondary tv-btn-sm">
            Review requests
          </Link>
        </div>
      )}
      {denied && (
        <div className="tv-alert tv-alert-error" role="alert" style={{ marginBottom: 16 }}>
          That area is only available to administrators.
        </div>
      )}

      <div className={styles.stats}>
        <Link href="/admin/bookings?status=pending" className={`${styles.stat} ${styles.red}`}>
          <span className={styles.statIcon} aria-hidden="true">
            <MdPendingActions />
          </span>
          <span className={styles.statLabel}>Pending bookings</span>
          <span className={styles.statValue}>{formatNumber(bookings.pending)}</span>
          <span className={styles.statHint}>Waiting for confirmation</span>
        </Link>
        <Link href="/admin/bookings" className={`${styles.stat} ${styles.blue}`}>
          <span className={styles.statIcon} aria-hidden="true">
            <MdEventNote />
          </span>
          <span className={styles.statLabel}>Bookings, last 30 days</span>
          <span className={styles.statValue}>{formatNumber(bookings.last30)}</span>
          <span className={styles.statHint}>{trend(bookings.last30, bookings.prev30)}</span>
        </Link>
        <div className={`${styles.stat} ${styles.green}`}>
          <span className={styles.statIcon} aria-hidden="true">
            <MdAttachMoney />
          </span>
          <span className={styles.statLabel}>Confirmed value</span>
          <span className={styles.statValue}>{formatPrice(bookings.revenue)}</span>
          <span className={styles.statHint}>Estimated, confirmed + completed</span>
        </div>
        <Link href="/admin/subscribers" className={`${styles.stat} ${styles.navy}`}>
          <span className={styles.statIcon} aria-hidden="true">
            <MdMarkEmailRead />
          </span>
          <span className={styles.statLabel}>Subscribers</span>
          <span className={styles.statValue}>{formatNumber(data.subscribers.total)}</span>
          <span className={styles.statHint}>+{formatNumber(data.subscribers.last30)} in the last 30 days</span>
        </Link>
      </div>

      <div className={styles.grid3}>
        <section className={styles.card} aria-labelledby="chart-title">
          <h2 id="chart-title" className={styles.cardTitle}>
            Booking requests, last 30 days
            <Link href="/admin/bookings">All bookings</Link>
          </h2>
          <BookingsChart series={data.series} />
        </section>
        <section className={styles.card} aria-labelledby="status-title">
          <h2 id="status-title" className={styles.cardTitle}>
            Bookings by status
          </h2>
          <div className={styles.bars}>
            {BOOKING_STATUSES.map((s) => {
              const count = bookings.byStatus[s.value] || 0;
              const pct = bookings.total ? Math.round((count / bookings.total) * 100) : 0;
              return (
                <Link key={s.value} href={`/admin/bookings?status=${s.value.toLowerCase()}`} className={styles.barRow} style={{ color: "inherit", textDecoration: "none" }}>
                  <span>{s.label}</span>
                  <span className={styles.barTrack} role="img" aria-label={`${s.label}: ${count} (${pct}%)`}>
                    <span className={styles.barFill} style={{ display: "block", width: `${pct}%`, background: STATUS_COLORS[s.value] }} />
                  </span>
                  <span className={styles.num}>{count}</span>
                </Link>
              );
            })}
          </div>
          <h3 className={styles.cardTitle} style={{ marginTop: 24, fontSize: "0.95rem" }}>
            Most requested
          </h3>
          {data.topItems.length === 0 ? (
            <p className={styles.subtitle}>No bookings yet.</p>
          ) : (
            <div className={styles.bars}>
              {data.topItems.map((t) => (
                <div key={t.title} className={styles.barRow} style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr) 32px" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={t.title}>
                    {t.title}
                  </span>
                  <span className={styles.barTrack}>
                    <span className={styles.barFill} style={{ display: "block", width: `${(t.count / maxTop) * 100}%`, background: "#3b82f6" }} />
                  </span>
                  <span className={styles.num}>{t.count}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className={styles.grid3} style={{ marginTop: 20 }}>
        <section className={styles.card} aria-labelledby="recent-title">
          <h2 id="recent-title" className={styles.cardTitle}>
            Latest booking requests
            <Link href="/admin/bookings">View all</Link>
          </h2>
          {data.recentBookings.length === 0 ? (
            <p className={styles.emptyState}>No bookings yet. They will appear here as soon as travellers send requests.</p>
          ) : (
            <div className={styles.tableWrap} style={{ border: 0 }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Reference</th>
                    <th scope="col">Guest</th>
                    <th scope="col">Trip</th>
                    <th scope="col">Travel date</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <Link href={`/admin/bookings/${b.id}`} className={styles.mono}>
                          {b.reference}
                        </Link>
                      </td>
                      <td>{b.fullName}</td>
                      <td>{b.itemTitle}</td>
                      <td>{formatDate(b.travelDate)}</td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <div className={styles.stack}>
          <section className={styles.card} aria-labelledby="activity-title">
            <h2 id="activity-title" className={styles.cardTitle}>
              Recent activity
              <Link href="/admin/activity">View log</Link>
            </h2>
            {data.recentActivity.length === 0 ? (
              <p className={styles.subtitle}>No activity recorded yet.</p>
            ) : (
              <ul className={styles.activity}>
                {data.recentActivity.map((a) => (
                  <li key={a.id}>
                    <span className={styles.dot} aria-hidden="true" />
                    <span className={styles.activityText}>
                      <span>{a.summary}</span>
                      <small>
                        {a.actor?.name || "Website visitor"}, {relativeTime(a.createdAt)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className={styles.card} aria-labelledby="status-system">
            <h2 id="status-system" className={styles.cardTitle}>
              System status
            </h2>
            <dl className={styles.definition}>
              <dt>Database</dt>
              <dd className={styles.statusOk}>Connected ({data.dbLatency} ms)</dd>
              <dt>Destinations</dt>
              <dd>
                {data.content.destinationsPublished} published of {data.content.destinations}
              </dd>
              <dt>Stays</dt>
              <dd>{data.content.staysPublished} published</dd>
              <dt>Stories</dt>
              <dd>{data.content.postsPublished} published</dd>
              <dt>Testimonials</dt>
              <dd>{data.content.testimonialsPublished} published</dd>
              <dt>Travellers</dt>
              <dd>
                {data.travellers.total} accounts (+{data.travellers.last30} this month)
              </dd>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
