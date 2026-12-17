import Link from "next/link";
import { MdAdd, MdEdit, MdOpenInNew } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Notice from "@/components/admin/Notice";
import DeleteButton from "@/components/admin/DeleteButton";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import ProductTile from "@/components/shop/ProductTile";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, boolParam, enumParam, pageParam, sortParam, str } from "@/lib/admin-query";
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { deleteProduct } from "../_actions/products";

export const metadata = { title: "Products" };

const SORTS = {
  order: (dir) => [{ sortOrder: dir }, { name: "asc" }],
  name: (dir) => [{ name: dir }],
  price: (dir) => [{ price: dir }],
  updated: (dir) => [{ updatedAt: dir }],
};

export default async function AdminProductsPage({ searchParams }) {
  await requireStaff("/admin/products");
  const sp = await searchParams;
  const q = str(sp.q);
  const published = boolParam(sp.published);
  const category = enumParam(sp.category, PRODUCT_CATEGORIES.map((c) => c.value));
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "order", "asc");
  const page = pageParam(sp.page);
  const where = {};
  if (q) where.OR = ["name", "summary", "slug"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
  if (published !== null) where.published = published;
  if (category) where.category = category;

  const [total, rows] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, include: { _count: { select: { orderItems: true } } } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, published: sp.published, category: sp.category };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Travel gear sold in the shop. Prices are in whole US dollars."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Products" }]}
        actions={
          <Link href="/admin/products/new" className="tv-btn tv-btn-primary">
            <MdAdd aria-hidden="true" /> New product
          </Link>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/products"
        search={q}
        searchPlaceholder="Name or summary"
        sort={sort}
        dir={dir}
        filters={[
          { name: "category", label: "Category", value: sp.category, options: PRODUCT_CATEGORIES.map((c) => ({ value: c.value.toLowerCase(), label: c.label })) },
          { name: "published", label: "Visibility", value: sp.published, options: [{ value: "yes", label: "Published" }, { value: "no", label: "Hidden" }] },
        ]}
      />
      <p className={styles.resultCount} role="status">
        {total} product{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Products"
        rows={rows}
        sort={{ basePath: "/admin/products", params: filterParams, sort, dir }}
        empty={q || category || published !== null ? "No products match these filters." : "No products yet. Add the first one."}
        columns={[
          {
            key: "name",
            label: "Product",
            sortKey: "name",
            primary: true,
            render: (p) => (
              <div className={styles.withThumb}>
                <span className={styles.thumb}>
                  <ProductTile product={p} sizes="56px" className={styles.thumbTile} />
                </span>
                <span className={styles.cellMain}>
                  <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
                  <span className={styles.cellSub}>{PRODUCT_CATEGORY_LABELS[p.category]}</span>
                </span>
              </div>
            ),
          },
          { key: "price", label: "Price", sortKey: "price", align: "end", render: (p) => formatPrice(p.price) },
          { key: "orders", label: "Ordered", align: "end", render: (p) => p._count.orderItems },
          {
            key: "status",
            label: "Status",
            render: (p) => (
              <span className={styles.badges}>
                <StatusBadge status={p.published ? "published" : "draft"} label={p.published ? "Published" : "Hidden"} />
                {!p.inStock && <StatusBadge status="inactive" label="Out of stock" />}
              </span>
            ),
          },
          { key: "order", label: "Order", sortKey: "order", align: "end", render: (p) => p.sortOrder },
          { key: "updated", label: "Updated", sortKey: "updated", render: (p) => formatDate(p.updatedAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (p) => (
              <div className={styles.rowActions}>
                {p.published && (
                  <Link href={`/shop/${p.slug}`} target="_blank" rel="noopener" className={styles.iconAction} aria-label={`View ${p.name} in the shop`}>
                    <MdOpenInNew aria-hidden="true" />
                  </Link>
                )}
                <Link href={`/admin/products/${p.id}`} className={styles.iconAction} aria-label={`Edit ${p.name}`}>
                  <MdEdit aria-hidden="true" />
                </Link>
                <DeleteButton action={deleteProduct} id={p.id} label={`“${p.name}”`} message="The product is removed from the shop. Past orders keep their item names and prices." />
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/products" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
