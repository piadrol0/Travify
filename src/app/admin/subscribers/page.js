import { MdDownload } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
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

  return (
    <>
      <PageHeader
        title="Subscribers"
        subtitle="People who subscribed in the “Reach out anytime” section."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Subscribers" }]}
        actions={
          <a href={`/api/admin/subscribers/export${qs({ q })}`} className="tv-btn tv-btn-secondary">
            <MdDownload aria-hidden="true" /> Export CSV
          </a>
        }
      />
      <ListToolbar basePath="/admin/subscribers" search={q} searchPlaceholder="Email address" sort={sort} dir={dir} />
      <p className={styles.resultCount} role="status">
        {formatNumber(total)} subscriber{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Subscribers"
        rows={rows}
        sort={{ basePath: "/admin/subscribers", params: { q }, sort, dir }}
        empty={q ? "No subscribers match your search." : "No subscribers yet."}
        columns={[
          { key: "email", label: "Email", sortKey: "email", primary: true, render: (s) => <a href={`mailto:${s.email}`}>{s.email}</a> },
          { key: "source", label: "Source", render: (s) => s.source },
          { key: "created", label: "Subscribed", sortKey: "created", render: (s) => formatDateTime(s.createdAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (s) => (
              <div className={styles.rowActions}>
                <DeleteButton action={deleteSubscriber} id={s.id} label={s.email} message="The address is removed from the mailing list." />
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/subscribers" params={{ q, sort, dir }} />
    </>
  );
}
