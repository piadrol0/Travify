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
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/constants";
import { PAGE_SIZE, pageParam, qs, sortParam } from "@/lib/admin-query";
import { orderWhere } from "@/lib/admin-filters";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";

export const metadata = { title: "Orders" };

const SORTS = {
  created: (dir) => [{ createdAt: dir }],
  customer: (dir) => [{ fullName: dir }],
  total: (dir) => [{ subtotal: dir }],
};

export default async function OrdersPage({ searchParams }) {
  await requireStaff("/admin/orders");
  const sp = await searchParams;
  const { where, q, status } = orderWhere(sp);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "created");
  const page = pageParam(sp.page);

  const [total, orders] = await prisma.$transaction([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        reference: true,
        fullName: true,
        email: true,
        status: true,
        subtotal: true,
        createdAt: true,
        items: { select: { name: true, quantity: true }, orderBy: { id: "asc" } },
      },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, status: status?.toLowerCase() };

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Order requests from the shop. Nothing is charged online: confirm stock, delivery and payment with the customer, then update the status."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Orders" }]}
        actions={
          <a href={`/api/admin/orders/export${qs(filterParams)}`} className="tv-btn tv-btn-secondary">
            <MdDownload aria-hidden="true" /> Export CSV
          </a>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/orders"
        search={q}
        searchPlaceholder="Reference, customer, email or item"
        filters={[{ name: "status", label: "Status", value: status?.toLowerCase(), options: ORDER_STATUSES.map((s) => ({ value: s.value.toLowerCase(), label: s.label })) }]}
        sort={sort}
        dir={dir}
      />
      <p className={styles.resultCount} role="status">
        {formatNumber(total)} order{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Orders"
        rows={orders}
        sort={{ basePath: "/admin/orders", params: filterParams, sort, dir }}
        empty={q || status ? "No orders match these filters." : "No orders yet. They appear here as soon as customers send them from the shop."}
        columns={[
          {
            key: "ref",
            label: "Order",
            primary: true,
            render: (o) => (
              <span className={styles.cellMain}>
                <Link href={`/admin/orders/${o.id}`} className={styles.mono}>
                  {o.reference}
                </Link>
                <span className={styles.cellSub}>{o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</span>
              </span>
            ),
          },
          {
            key: "customer",
            label: "Customer",
            sortKey: "customer",
            render: (o) => (
              <span className={styles.cellMain}>
                <span>{o.fullName}</span>
                <span className={styles.cellSub}>{o.email}</span>
              </span>
            ),
          },
          { key: "total", label: "Items total", sortKey: "total", align: "end", render: (o) => formatPrice(o.subtotal) },
          { key: "status", label: "Status", render: (o) => <StatusBadge status={o.status} label={ORDER_STATUS_LABELS[o.status]} /> },
          { key: "created", label: "Placed", sortKey: "created", render: (o) => formatDate(o.createdAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (o) => (
              <div className={styles.rowActions}>
                <Link href={`/admin/orders/${o.id}`} className={styles.iconAction} aria-label={`Open order ${o.reference}`}>
                  <MdOpenInNew aria-hidden="true" />
                </Link>
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/orders" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
