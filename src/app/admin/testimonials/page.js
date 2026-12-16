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
  const headerProps = { basePath: "/admin/testimonials", params: filterParams, sort, dir };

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
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>No testimonials found.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="Author" column="author" {...headerProps} />
                <th scope="col">Quote</th>
                <SortHeader label="Rating" column="rating" {...headerProps} />
                <th scope="col">Status</th>
                <SortHeader label="Order" column="order" className={styles.num} {...headerProps} />
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className={styles.withThumb}>
                      <span className={styles.thumb} style={{ width: 40, height: 40, borderRadius: "50%" }}>
                        {t.avatar && <Image src={t.avatar} alt="" fill sizes="40px" />}
                      </span>
                      <span className={styles.cellMain}>
                        <Link href={`/admin/testimonials/${t.id}`}>{t.author}</Link>
                        {t.role && <span className={styles.cellSub}>{t.role}</span>}
                      </span>
                    </div>
                  </td>
                  <td style={{ maxWidth: 420 }}>
                    <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{t.quote}</span>
                  </td>
                  <td>
                    <Stars rating={t.rating} className={styles.cellSub} />
                  </td>
                  <td>
                    <StatusBadge status={t.published ? "published" : "draft"} label={t.published ? "Published" : "Hidden"} />
                  </td>
                  <td className={styles.num}>{t.sortOrder}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <Link href={`/admin/testimonials/${t.id}`} className={styles.iconAction} aria-label={`Edit testimonial by ${t.author}`}>
                        <MdEdit aria-hidden="true" />
                      </Link>
                      <DeleteButton action={deleteTestimonial} id={t.id} label={`the testimonial by ${t.author}`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/testimonials" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
