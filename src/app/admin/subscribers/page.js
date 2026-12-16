import { MdDownload } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import SortHeader from "@/components/admin/SortHeader";
import DeleteButton from "@/components/admin/DeleteButton";
import Pagination from "@/components/site/Pagination";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, pageParam, qs, sortParam } from "@/lib/admin-query";
import { subscriberWhere } from "@/lib/admin-filters";
import { formatDateTime, formatNumber } from "@/lib/format";
import { deleteSubscriber } from "../_actions/subscribers";

export const metadata = { title: "Subscribers" };

const SORTS = { created: (dir) => [{ createdAt: dir }], email: (dir) => [{ email: dir }] };

export default async function SubscribersPage({ searchParams }) {
  await requireStaff("/admin/subscribers");
  const sp = await searchParams;
  const { where, q } = subscriberWhere(sp);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "created");
  const page = pageParam(sp.page);
  const [total, rows] = await prisma.$transaction([
    prisma.subscriber.count({ where }),
    prisma.subscriber.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const headerProps = { basePath: "/admin/subscribers", params: { q }, sort, dir };

  return (
    <>
      <PageHeader
        title="Subscribers"
        subtitle="People who left their email in the “Reach Out Anytime” form."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Subscribers" }]}
        actions={
          <a href={`/api/admin/subscribers/export${qs({ q })}`} className="tv-btn tv-btn-outline">
            <MdDownload aria-hidden="true" /> Export CSV
          </a>
        }
      />
      <ListToolbar basePath="/admin/subscribers" search={q} searchPlaceholder="Email address" sort={sort} dir={dir} />
      <p className={styles.resultCount} role="status">
        {formatNumber(total)} subscriber{total === 1 ? "" : "s"}
      </p>
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>{q ? "No subscribers match your search." : "No subscribers yet."}</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="Email" column="email" {...headerProps} />
                <th scope="col">Source</th>
                <SortHeader label="Subscribed" column="created" {...headerProps} />
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <a href={`mailto:${s.email}`}>{s.email}</a>
                  </td>
                  <td>{s.source}</td>
                  <td>{formatDateTime(s.createdAt)}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <DeleteButton action={deleteSubscriber} id={s.id} label={s.email} message="The address is removed from the mailing list." />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/subscribers" params={{ q, sort, dir }} />
    </>
  );
}
