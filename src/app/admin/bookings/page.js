import Link from "next/link";
import { MdDownload, MdOpenInNew } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Notice from "@/components/admin/Notice";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BOOKING_STATUSES } from "@/lib/constants";
import { PAGE_SIZE, pageParam, qs, sortParam } from "@/lib/admin-query";
import { bookingWhere } from "@/lib/admin-filters";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";

export const metadata = { title: "Bookings" };

const SORTS = {
  created: (dir) => [{ createdAt: dir }],
  travel: (dir) => [{ travelDate: dir }, { createdAt: "desc" }],
  guest: (dir) => [{ fullName: dir }],
  total: (dir) => [{ estimatedTotal: { sort: dir, nulls: "last" } }],
};

export default async function BookingsPage({ searchParams }) {
  await requireStaff("/admin/bookings");
  const sp = await searchParams;
  const { where, q, status } = bookingWhere(sp);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "created");
  const page = pageParam(sp.page);

  const [total, bookings] = await prisma.$transaction([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        reference: true,
        fullName: true,
        email: true,
        itemTitle: true,
        travelDate: true,
        guests: true,
        nights: true,
        status: true,
        estimatedTotal: true,
        createdAt: true,
        stayId: true,
      },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, status: status?.toLowerCase() };

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle="Booking requests sent from the website. Confirm, complete or cancel them here."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Bookings" }]}
        actions={
          <a href={`/api/admin/bookings/export${qs(filterParams)}`} className="tv-btn tv-btn-secondary">
            <MdDownload aria-hidden="true" /> Export CSV
          </a>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/bookings"
        search={q}
        searchPlaceholder="Reference, guest, email or trip"
        filters={[{ name: "status", label: "Status", value: status?.toLowerCase(), options: BOOKING_STATUSES.map((s) => ({ value: s.value.toLowerCase(), label: s.label })) }]}
        sort={sort}
        dir={dir}
      />
      <p className={styles.resultCount} role="status">
        {formatNumber(total)} booking{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Bookings"
        rows={bookings}
        sort={{ basePath: "/admin/bookings", params: filterParams, sort, dir }}
        empty={q || status ? "No bookings match these filters." : "No booking requests yet. They appear here as soon as travellers send them."}
        columns={[
          {
            key: "ref",
            label: "Booking",
            primary: true,
            render: (b) => (
              <span className={styles.cellMain}>
                <Link href={`/admin/bookings/${b.id}`} className={styles.mono}>
                  {b.reference}
                </Link>
                <span className={styles.cellSub}>{b.itemTitle}</span>
              </span>
            ),
          },
          {
            key: "guest",
            label: "Guest",
            sortKey: "guest",
            render: (b) => (
              <span className={styles.cellMain}>
                <span>{b.fullName}</span>
                <span className={styles.cellSub}>{b.email}</span>
              </span>
            ),
          },
          {
            key: "party",
            label: "Party",
            render: (b) => (
              <span className={styles.cellSub}>
                {b.stayId ? "Stay" : "Trip"}, {b.guests} guest{b.guests > 1 ? "s" : ""}
                {b.nights ? `, ${b.nights} night${b.nights > 1 ? "s" : ""}` : ""}
              </span>
            ),
          },
          { key: "travel", label: "Travel date", sortKey: "travel", render: (b) => formatDate(b.travelDate) },
          { key: "total", label: "Est. total", sortKey: "total", align: "end", render: (b) => (b.estimatedTotal != null ? formatPrice(b.estimatedTotal) : "—") },
          { key: "status", label: "Status", render: (b) => <StatusBadge status={b.status} /> },
          { key: "created", label: "Received", sortKey: "created", render: (b) => formatDate(b.createdAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (b) => (
              <div className={styles.rowActions}>
                <Link href={`/admin/bookings/${b.id}`} className={styles.iconAction} aria-label={`Open booking ${b.reference}`}>
                  <MdOpenInNew aria-hidden="true" />
                </Link>
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/bookings" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
