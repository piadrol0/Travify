import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Pagination from "@/components/site/Pagination";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { pageParam, str } from "@/lib/admin-query";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Activity log" };

const ENTITIES = ["Booking", "Order", "Destination", "Stay", "Post", "Product", "Testimonial", "Message", "Subscriber", "User", "SiteSettings"];
const ENTITY_LABELS = { Post: "Story", SiteSettings: "Settings" };
const PER_PAGE = 30;

export default async function ActivityPage({ searchParams }) {
  await requireStaff("/admin/activity");
  const sp = await searchParams;
  const q = str(sp.q);
  const entity = ENTITIES.find((e) => e.toLowerCase() === str(sp.entity).toLowerCase()) || null;
  const page = pageParam(sp.page);
  const where = {};
  if (entity) where.entity = entity;
  if (q) where.summary = { contains: q, mode: "insensitive" };
  const [total, rows] = await prisma.$transaction([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: { id: true, action: true, entity: true, summary: true, createdAt: true, actor: { select: { name: true, email: true } } },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  return (
    <>
      <PageHeader title="Activity log" subtitle="An audit trail of changes made in the admin panel and important website events." crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Activity log" }]} />
      <ListToolbar
        basePath="/admin/activity"
        search={q}
        searchPlaceholder="Search descriptions"
        filters={[{ name: "entity", label: "Type", value: entity?.toLowerCase(), options: ENTITIES.map((e) => ({ value: e.toLowerCase(), label: ENTITY_LABELS[e] || e })) }]}
      />
      <p className={styles.resultCount} role="status">
        {total} event{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Activity"
        rows={rows}
        empty="No activity found."
        columns={[
          { key: "summary", label: "Description", primary: true, render: (r) => r.summary },
          { key: "who", label: "Who", render: (r) => (r.actor ? <span title={r.actor.email}>{r.actor.name}</span> : <span className={styles.cellSub}>{r.action.startsWith("seed.") ? "Setup script" : "Website visitor"}</span>) },
          { key: "event", label: "Event", render: (r) => <span className={styles.cellSub}>{r.action}</span> },
          { key: "when", label: "When", render: (r) => <span style={{ whiteSpace: "nowrap" }}>{formatDateTime(r.createdAt)}</span> },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/activity" params={{ q, entity: entity?.toLowerCase() }} />
    </>
  );
}
