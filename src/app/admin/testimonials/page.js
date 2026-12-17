import Image from "next/image";
import Link from "next/link";
import { MdAdd, MdEdit } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Notice from "@/components/admin/Notice";
import DeleteButton from "@/components/admin/DeleteButton";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import Stars from "@/components/ui/Stars";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, boolParam, pageParam, sortParam, str } from "@/lib/admin-query";
import { deleteTestimonial } from "../_actions/testimonials";

export const metadata = { title: "Testimonials" };

const SORTS = {
  order: (dir) => [{ sortOrder: dir }, { createdAt: "asc" }],
  author: (dir) => [{ author: dir }],
  rating: (dir) => [{ rating: dir }],
};

function initials(name) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default async function AdminTestimonialsPage({ searchParams }) {
  await requireStaff("/admin/testimonials");
  const sp = await searchParams;
  const q = str(sp.q);
  const published = boolParam(sp.published);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "order", "asc");
  const page = pageParam(sp.page);
  const where = {};
  if (q) where.OR = [{ author: { contains: q, mode: "insensitive" } }, { quote: { contains: q, mode: "insensitive" } }];
  if (published !== null) where.published = published;
  const [total, rows] = await prisma.$transaction([
    prisma.testimonial.count({ where }),
    prisma.testimonial.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, published: sp.published };

  return (
    <>
      <PageHeader
        title="Testimonials"
        subtitle="Quotes shown in the carousel on the home page."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Testimonials" }]}
        actions={
          <Link href="/admin/testimonials/new" className="tv-btn tv-btn-primary">
            <MdAdd aria-hidden="true" /> New testimonial
          </Link>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/testimonials"
        search={q}
        searchPlaceholder="Author or quote"
        sort={sort}
        dir={dir}
        filters={[{ name: "published", label: "Visibility", value: sp.published, options: [{ value: "yes", label: "Published" }, { value: "no", label: "Hidden" }] }]}
      />
      <p className={styles.resultCount} role="status">
        {total} testimonial{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Testimonials"
        rows={rows}
        sort={{ basePath: "/admin/testimonials", params: filterParams, sort, dir }}
        empty="No testimonials match these filters."
        columns={[
          {
            key: "author",
            label: "Author",
            sortKey: "author",
            primary: true,
            render: (t) => (
              <div className={styles.withThumb}>
                <span className={styles.thumb} style={{ width: 40, height: 40, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 600 }}>
                  {t.avatar ? <Image src={t.avatar} alt="" fill sizes="40px" /> : initials(t.author)}
                </span>
                <span className={styles.cellMain}>
                  <Link href={`/admin/testimonials/${t.id}`}>{t.author}</Link>
                  {t.role && <span className={styles.cellSub}>{t.role}</span>}
                </span>
              </div>
            ),
          },
          {
            key: "quote",
            label: "Quote",
            render: (t) => (
              <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", maxWidth: 420 }}>{t.quote}</span>
            ),
          },
          { key: "rating", label: "Rating", sortKey: "rating", render: (t) => <Stars rating={t.rating} className={styles.cellSub} /> },
          { key: "status", label: "Status", render: (t) => <StatusBadge status={t.published ? "published" : "draft"} label={t.published ? "Published" : "Hidden"} /> },
          { key: "order", label: "Order", sortKey: "order", align: "end", render: (t) => t.sortOrder },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (t) => (
              <div className={styles.rowActions}>
                <Link href={`/admin/testimonials/${t.id}`} className={styles.iconAction} aria-label={`Edit testimonial by ${t.author}`}>
                  <MdEdit aria-hidden="true" />
                </Link>
                <DeleteButton action={deleteTestimonial} id={t.id} label={`the testimonial by ${t.author}`} />
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/testimonials" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
