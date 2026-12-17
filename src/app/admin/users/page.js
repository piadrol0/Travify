import Link from "next/link";
import { MdAdd, MdEdit } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Notice from "@/components/admin/Notice";
import DeleteButton from "@/components/admin/DeleteButton";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "@/components/admin/Admin.module.css";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ROLES, ROLE_LABELS } from "@/lib/constants";
import { PAGE_SIZE, boolParam, enumParam, pageParam, sortParam, str } from "@/lib/admin-query";
import { formatDate, relativeTime } from "@/lib/format";
import { deleteUser } from "../_actions/users";

export const metadata = { title: "Users" };

const SORTS = {
  created: (dir) => [{ createdAt: dir }],
  name: (dir) => [{ name: dir }],
  login: (dir) => [{ lastLoginAt: { sort: dir, nulls: "last" } }],
};

export default async function UsersPage({ searchParams }) {
  const me = await requireAdmin("/admin/users");
  const sp = await searchParams;
  const q = str(sp.q);
  const role = enumParam(sp.role, ROLES.map((r) => r.value));
  const active = boolParam(sp.active);
  const resetOnly = sp.reset === "open";
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "created");
  const page = pageParam(sp.page);
  const where = {};
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }];
  if (role) where.role = role;
  if (active !== null) where.isActive = active;
  if (resetOnly) where.resetRequests = { some: { resolvedAt: null } };
  const [total, rows] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        _count: { select: { bookings: true, resetRequests: { where: { resolvedAt: null } } } },
      },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, role: role?.toLowerCase(), active: sp.active, reset: resetOnly ? "open" : "" };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Traveller accounts and team members. Editors manage content and bookings; administrators also manage users and settings."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Users" }]}
        actions={
          <Link href="/admin/users/new" className="tv-btn tv-btn-primary">
            <MdAdd aria-hidden="true" /> New user
          </Link>
        }
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/users"
        search={q}
        searchPlaceholder="Name or email"
        sort={sort}
        dir={dir}
        filters={[
          { name: "role", label: "Role", value: role?.toLowerCase(), options: ROLES.map((r) => ({ value: r.value.toLowerCase(), label: r.label })) },
          { name: "active", label: "Status", value: sp.active, options: [{ value: "yes", label: "Active" }, { value: "no", label: "Inactive" }] },
          { name: "reset", label: "Password reset", value: resetOnly ? "open" : "", options: [{ value: "open", label: "Requested" }] },
        ]}
      />
      <p className={styles.resultCount} role="status">
        {total} user{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Users"
        rows={rows}
        sort={{ basePath: "/admin/users", params: filterParams, sort, dir }}
        empty="No users match these filters."
        columns={[
          {
            key: "name",
            label: "User",
            sortKey: "name",
            primary: true,
            render: (u) => (
              <span className={styles.cellMain}>
                <Link href={`/admin/users/${u.id}`}>
                  {u.name}
                  {u.id === me.id ? " (you)" : ""}
                </Link>
                <span className={styles.cellSub}>{u.email}</span>
              </span>
            ),
          },
          { key: "role", label: "Role", render: (u) => <StatusBadge status={u.role} label={ROLE_LABELS[u.role]} /> },
          {
            key: "status",
            label: "Status",
            render: (u) => (
              <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
                <StatusBadge status={u.isActive ? "active" : "inactive"} label={u.isActive ? "Active" : "Inactive"} />
                {u._count.resetRequests > 0 && <StatusBadge status="pending" label="Reset requested" />}
              </span>
            ),
          },
          { key: "bookings", label: "Bookings", align: "end", render: (u) => u._count.bookings },
          { key: "login", label: "Last sign-in", sortKey: "login", render: (u) => (u.lastLoginAt ? relativeTime(u.lastLoginAt) : "Never") },
          { key: "created", label: "Joined", sortKey: "created", render: (u) => formatDate(u.createdAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (u) => (
              <div className={styles.rowActions}>
                <Link href={`/admin/users/${u.id}`} className={styles.iconAction} aria-label={`Edit ${u.name}`}>
                  <MdEdit aria-hidden="true" />
                </Link>
                {u.id !== me.id && (
                  <DeleteButton action={deleteUser} id={u.id} label={u.email} message="The account is deleted and signed out. Their bookings are kept as guest bookings." />
                )}
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/users" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
