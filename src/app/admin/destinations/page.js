import Image from "next/image";
import Link from "next/link";
import { MdAdd, MdEdit, MdOpenInNew } from "react-icons/md";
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
import { LANDSCAPES, LANDSCAPE_LABELS } from "@/lib/constants";
import { PAGE_SIZE, boolParam, enumParam, pageParam, sortParam, str } from "@/lib/admin-query";
import { formatDate, formatPrice } from "@/lib/format";
import { deleteDestination } from "../_actions/destinations";

export const metadata = { title: "Destinations" };

const SORTS = {
  order: (dir) => [{ sortOrder: dir }, { title: "asc" }],
  title: (dir) => [{ title: dir }],
  price: (dir) => [{ priceFrom: { sort: dir, nulls: "last" } }],
  updated: (dir) => [{ updatedAt: dir }],
  bookings: (dir) => [{ bookings: { _count: dir } }],
};

export default async function AdminDestinationsPage({ searchParams }) {
  await requireStaff("/admin/destinations");
  const sp = await searchParams;
  const q = str(sp.q);
  const landscape = enumParam(sp.landscape, LANDSCAPES.map((l) => l.value));
  const published = boolParam(sp.published);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "order", "asc");
  const page = pageParam(sp.page);

  const where = {};
  if (q) where.OR = ["title", "location", "country"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
  if (landscape) where.landscape = landscape;
  if (published !== null) where.published = published;

  const [total, rows] = await prisma.$transaction([
    prisma.destination.count({ where }),
    prisma.destination.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        slug: true,
        title: true,
        location: true,
        country: true,
        landscape: true,
        image: true,
        priceFrom: true,
        featured: true,
        published: true,
        sortOrder: true,
        updatedAt: true,
        _count: { select: { bookings: true } },
      },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, landscape: landscape?.toLowerCase(), published: sp.published };
  const headerProps = { basePath: "/admin/destinations", params: filterParams, sort, dir };

  return (
    <>
      <PageHeader
        title="Destinations"
        subtitle="Trips shown in “Recommended Destination” and on the destinations page."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Destinations" }]}
        actions={
          <Link href="/admin/destinations/new" className="tv-btn tv-btn-primary">
            <MdAdd aria-hidden="true" /> New destination
          </Link>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/destinations"
        search={q}
        searchPlaceholder="Title, location or country"
        sort={sort}
        dir={dir}
        filters={[
          { name: "landscape", label: "Landscape", value: landscape?.toLowerCase(), options: LANDSCAPES.map((l) => ({ value: l.value.toLowerCase(), label: l.label })) },
          { name: "published", label: "Visibility", value: sp.published, options: [{ value: "yes", label: "Published" }, { value: "no", label: "Hidden" }] },
        ]}
      />
      <p className={styles.resultCount} role="status">
        {total} destination{total === 1 ? "" : "s"}
      </p>
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>No destinations found.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="Destination" column="title" {...headerProps} />
                <th scope="col">Landscape</th>
                <SortHeader label="Price from" column="price" className={styles.num} {...headerProps} />
                <SortHeader label="Bookings" column="bookings" className={styles.num} {...headerProps} />
                <th scope="col">Status</th>
                <SortHeader label="Order" column="order" className={styles.num} {...headerProps} />
                <SortHeader label="Updated" column="updated" {...headerProps} />
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div className={styles.withThumb}>
                      <span className={styles.thumb}>
                        <Image src={d.image} alt="" fill sizes="56px" />
                      </span>
                      <span className={styles.cellMain}>
                        <Link href={`/admin/destinations/${d.id}`}>{d.title}</Link>
                        <span className={styles.cellSub}>
                          {d.location}, {d.country}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td>{LANDSCAPE_LABELS[d.landscape]}</td>
                  <td className={styles.num}>{d.priceFrom != null ? formatPrice(d.priceFrom) : "—"}</td>
                  <td className={styles.num}>{d._count.bookings}</td>
                  <td>
                    <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
                      <StatusBadge status={d.published ? "published" : "draft"} label={d.published ? "Published" : "Hidden"} />
                      {d.featured && <StatusBadge status="confirmed" label="Featured" />}
                    </span>
                  </td>
                  <td className={styles.num}>{d.sortOrder}</td>
                  <td>{formatDate(d.updatedAt)}</td>
                  <td>
                    <div className={styles.rowActions}>
                      {d.published && (
                        <Link href={`/destinations/${d.slug}`} target="_blank" rel="noopener" className={styles.iconAction} aria-label={`View ${d.title} on the website`}>
                          <MdOpenInNew aria-hidden="true" />
                        </Link>
                      )}
                      <Link href={`/admin/destinations/${d.id}`} className={styles.iconAction} aria-label={`Edit ${d.title}`}>
                        <MdEdit aria-hidden="true" />
                      </Link>
                      <DeleteButton
                        action={deleteDestination}
                        id={d.id}
                        label={`“${d.title}”`}
                        message={`This removes the destination from the website. ${d._count.bookings} existing booking(s) keep their details.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/destinations" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
