import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import Pagination from "@/components/site/Pagination";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { pageParam, str } from "@/lib/admin-query";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Activity log" };

const ENTITIES = ["Booking", "Destination", "Stay", "Post", "Testimonial", "Subscriber", "User", "SiteSettings"];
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
        filters={[{ name: "entity", label: "Type", value: entity?.toLowerCase(), options: ENTITIES.map((e) => ({ value: e.toLowerCase(), label: e === "SiteSettings" ? "Settings" : e })) }]}
      />
      <p className={styles.resultCount} role="status">
        {total} event{total === 1 ? "" : "s"}
      </p>
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>No activity found.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Who</th>
                <th scope="col">Event</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{formatDateTime(r.createdAt)}</td>
                  <td>{r.actor ? <span title={r.actor.email}>{r.actor.name}</span> : <span className={styles.cellSub}>Website visitor</span>}</td>
                  <td className={styles.mono}>{r.action}</td>
                  <td>{r.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/activity" params={{ q, entity: entity?.toLowerCase() }} />
    </>
  );
}
