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
import { CATEGORY_LABELS, POST_CATEGORIES } from "@/lib/constants";
import { PAGE_SIZE, boolParam, enumParam, pageParam, sortParam, str } from "@/lib/admin-query";
import { formatDate } from "@/lib/format";
import { deletePost } from "../_actions/posts";

export const metadata = { title: "Blog posts" };

const SORTS = {
  published: (dir) => [{ publishedAt: dir }],
  title: (dir) => [{ title: dir }],
  updated: (dir) => [{ updatedAt: dir }],
};

export default async function AdminPostsPage({ searchParams }) {
  await requireStaff("/admin/posts");
  const sp = await searchParams;
  const q = str(sp.q);
  const category = enumParam(sp.category, POST_CATEGORIES.map((c) => c.value));
  const published = boolParam(sp.published);
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "published", "desc");
  const page = pageParam(sp.page);
  const where = {};
  if (q) where.OR = [{ title: { contains: q, mode: "insensitive" } }, { excerpt: { contains: q, mode: "insensitive" } }];
  if (category) where.category = category;
  if (published !== null) where.published = published;

  const [total, rows] = await prisma.$transaction([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, slug: true, title: true, image: true, category: true, published: true, publishedAt: true, updatedAt: true, authorName: true },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const now = new Date();
  const filterParams = { q, category: category?.toLowerCase(), published: sp.published };
  const headerProps = { basePath: "/admin/posts", params: filterParams, sort, dir };

  return (
    <>
      <PageHeader
        title="Blog posts"
        subtitle="Travel stories shown on the home page and the blog."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Blog posts" }]}
        actions={
          <Link href="/admin/posts/new" className="tv-btn tv-btn-primary">
            <MdAdd aria-hidden="true" /> New post
          </Link>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/posts"
        search={q}
        searchPlaceholder="Title or excerpt"
        sort={sort}
        dir={dir}
        filters={[
          { name: "category", label: "Category", value: category?.toLowerCase(), options: POST_CATEGORIES.map((c) => ({ value: c.value.toLowerCase(), label: c.label })) },
          { name: "published", label: "Visibility", value: sp.published, options: [{ value: "yes", label: "Published" }, { value: "no", label: "Draft" }] },
        ]}
      />
      <p className={styles.resultCount} role="status">
        {total} post{total === 1 ? "" : "s"}
      </p>
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>No posts found.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="Post" column="title" {...headerProps} />
                <th scope="col">Category</th>
                <th scope="col">Status</th>
                <SortHeader label="Publish date" column="published" {...headerProps} />
                <SortHeader label="Updated" column="updated" {...headerProps} />
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const scheduled = p.published && p.publishedAt > now;
                const live = p.published && !scheduled;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className={styles.withThumb}>
                        <span className={styles.thumb}>
                          <Image src={p.image} alt="" fill sizes="56px" />
                        </span>
                        <span className={styles.cellMain}>
                          <Link href={`/admin/posts/${p.id}`}>{p.title}</Link>
                          {p.authorName && <span className={styles.cellSub}>By {p.authorName}</span>}
                        </span>
                      </div>
                    </td>
                    <td>{CATEGORY_LABELS[p.category]}</td>
                    <td>
                      <StatusBadge
                        status={live ? "published" : scheduled ? "pending" : "draft"}
                        label={live ? "Published" : scheduled ? "Scheduled" : "Draft"}
                      />
                    </td>
                    <td>{formatDate(p.publishedAt)}</td>
                    <td>{formatDate(p.updatedAt)}</td>
                    <td>
                      <div className={styles.rowActions}>
                        {live && (
                          <Link href={`/blog/${p.slug}`} target="_blank" rel="noopener" className={styles.iconAction} aria-label={`View ${p.title} on the website`}>
                            <MdOpenInNew aria-hidden="true" />
                          </Link>
                        )}
                        <Link href={`/admin/posts/${p.id}`} className={styles.iconAction} aria-label={`Edit ${p.title}`}>
                          <MdEdit aria-hidden="true" />
                        </Link>
                        <DeleteButton action={deletePost} id={p.id} label={`“${p.title}”`} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/posts" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
