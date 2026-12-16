import Image from "next/image";
import Link from "next/link";
import { MdAdd, MdEdit } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import SortHeader from "@/components/admin/SortHeader";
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
  const headerProps = { basePath: "/admin/stays", params: filterParams, sort, dir };

  return (
    <>
      <PageHeader
        title="Stays"
        subtitle="Hotels and villas shown in “Top Stay Picks” on the home page."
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
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>No stays found.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="Stay" column="name" {...headerProps} />
                <SortHeader label="Code" column="code" {...headerProps} />
                <SortHeader label="Per night" column="price" className={styles.num} {...headerProps} />
                <th scope="col" className={styles.num}>
                  Bookings
                </th>
                <th scope="col">Status</th>
                <SortHeader label="Order" column="order" className={styles.num} {...headerProps} />
                <SortHeader label="Updated" column="updated" {...headerProps} />
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className={styles.withThumb}>
                      <span className={styles.thumb}>
                        <Image src={s.image} alt="" fill sizes="56px" />
                      </span>
                      <span className={styles.cellMain}>
                        <Link href={`/admin/stays/${s.id}`}>{s.name}</Link>
                        <span className={styles.cellSub}>{s.location}</span>
                      </span>
                    </div>
                  </td>
                  <td className={styles.mono}>-{s.code}</td>
                  <td className={styles.num}>{s.pricePerNight != null ? formatPrice(s.pricePerNight) : "—"}</td>
                  <td className={styles.num}>{s._count.bookings}</td>
                  <td>
                    <StatusBadge status={s.published ? "published" : "draft"} label={s.published ? "Published" : "Hidden"} />
                  </td>
                  <td className={styles.num}>{s.sortOrder}</td>
                  <td>{formatDate(s.updatedAt)}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <Link href={`/admin/stays/${s.id}`} className={styles.iconAction} aria-label={`Edit ${s.name}`}>
                        <MdEdit aria-hidden="true" />
                      </Link>
                      <DeleteButton action={deleteStay} id={s.id} label={`“${s.name}”`} message="The stay is removed from the website. Existing bookings keep their details." />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/stays" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
