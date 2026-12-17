import Image from "next/image";
import Link from "next/link";
import { MdAdd, MdEdit, MdOpenInNew } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Notice from "@/components/admin/Notice";
import DeleteButton from "@/components/admin/DeleteButton";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, boolParam, pageParam, sortParam, str } from "@/lib/admin-query";
import { formatDate, formatPrice } from "@/lib/format";
import { deleteStay } from "../_actions/stays";

export const metadata = { title: "Stays" };

const SORTS = {
  order: (dir) => [{ sortOrder: dir }, { code: "asc" }],
  name: (dir) => [{ name: dir }],
  code: (dir) => [{ code: dir }],
  price: (dir) => [{ pricePerNight: { sort: dir, nulls: "last" } }],
  updated: (dir) => [{ updatedAt: dir }],
};

export default async function AdminStaysPage({ searchParams }) {
  await requireStaff("/admin/stays");
  const sp = await searchParams;
  const q = str(sp.q);
  const published = boolParam(sp.published);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "order", "asc");
  const page = pageParam(sp.page);
  const where = {};
  if (q) where.OR = ["name", "location", "code"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
  if (published !== null) where.published = published;

  const [total, rows] = await prisma.$transaction([
    prisma.stay.count({ where }),
    prisma.stay.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, include: { _count: { select: { bookings: true } } } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, published: sp.published };

  return (
    <>
      <PageHeader
        title="Stays"
        subtitle="Hotels, villas and lodges shown on the stays page and in “Top stay picks”."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Stays" }]}
        actions={
          <Link href="/admin/stays/new" className="tv-btn tv-btn-primary">
            <MdAdd aria-hidden="true" /> New stay
          </Link>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/stays"
        search={q}
        searchPlaceholder="Name, location or code"
        sort={sort}
        dir={dir}
        filters={[{ name: "published", label: "Visibility", value: sp.published, options: [{ value: "yes", label: "Published" }, { value: "no", label: "Hidden" }] }]}
      />
      <p className={styles.resultCount} role="status">
        {total} stay{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Stays"
        rows={rows}
        sort={{ basePath: "/admin/stays", params: filterParams, sort, dir }}
        empty="No stays match these filters."
        columns={[
          {
            key: "name",
            label: "Stay",
            sortKey: "name",
            primary: true,
            render: (s) => (
              <div className={styles.withThumb}>
                <span className={styles.thumb}>
                  <Image src={s.image} alt="" fill sizes="56px" />
                </span>
                <span className={styles.cellMain}>
                  <Link href={`/admin/stays/${s.id}`}>{s.name}</Link>
                  <span className={styles.cellSub}>{s.location}</span>
                </span>
              </div>
            ),
          },
          { key: "code", label: "Code", sortKey: "code", render: (s) => <span className={styles.mono}>-{s.code}</span> },
          { key: "price", label: "Per night", sortKey: "price", align: "end", render: (s) => (s.pricePerNight != null ? formatPrice(s.pricePerNight) : "—") },
          { key: "bookings", label: "Bookings", align: "end", render: (s) => s._count.bookings },
          { key: "status", label: "Status", render: (s) => <StatusBadge status={s.published ? "published" : "draft"} label={s.published ? "Published" : "Hidden"} /> },
          { key: "order", label: "Order", sortKey: "order", align: "end", render: (s) => s.sortOrder },
          { key: "updated", label: "Updated", sortKey: "updated", render: (s) => formatDate(s.updatedAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (s) => (
              <div className={styles.rowActions}>
                {s.published && (
                  <Link href={`/stays/${s.slug}`} target="_blank" rel="noopener" className={styles.iconAction} aria-label={`View ${s.name} on the website`}>
                    <MdOpenInNew aria-hidden="true" />
                  </Link>
                )}
                <Link href={`/admin/stays/${s.id}`} className={styles.iconAction} aria-label={`Edit ${s.name}`}>
                  <MdEdit aria-hidden="true" />
                </Link>
                <DeleteButton action={deleteStay} id={s.id} label={`“${s.name}”`} message="The stay is removed from the website. Existing bookings keep their details." />
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/stays" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
