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
  const { key: sort, dir, orderBy } = sortParam(sp, SORTS, "created");
  const page = pageParam(sp.page);
  const where = {};
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }];
  if (role) where.role = role;
  if (active !== null) where.isActive = active;
  const [total, rows] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, email: true, role: true, isActive: true, lastLoginAt: true, createdAt: true, _count: { select: { bookings: true } } },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams = { q, role: role?.toLowerCase(), active: sp.active };
  const headerProps = { basePath: "/admin/users", params: filterParams, sort, dir };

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
        ]}
      />
      <p className={styles.resultCount} role="status">
        {total} user{total === 1 ? "" : "s"}
      </p>
      <div className={styles.tableWrap}>
        {rows.length === 0 ? (
          <p className={styles.emptyState}>No users found.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <SortHeader label="User" column="name" {...headerProps} />
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col" className={styles.num}>
                  Bookings
                </th>
                <SortHeader label="Last sign-in" column="login" {...headerProps} />
                <SortHeader label="Joined" column="created" {...headerProps} />
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td>
                    <span className={styles.cellMain}>
                      <Link href={`/admin/users/${u.id}`}>
                        {u.name}
                        {u.id === me.id ? " (you)" : ""}
                      </Link>
                      <span className={styles.cellSub}>{u.email}</span>
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={u.role} label={ROLE_LABELS[u.role]} />
                  </td>
                  <td>
                    <StatusBadge status={u.isActive ? "active" : "inactive"} label={u.isActive ? "Active" : "Inactive"} />
                  </td>
                  <td className={styles.num}>{u._count.bookings}</td>
                  <td>{u.lastLoginAt ? relativeTime(u.lastLoginAt) : "Never"}</td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <Link href={`/admin/users/${u.id}`} className={styles.iconAction} aria-label={`Edit ${u.name}`}>
                        <MdEdit aria-hidden="true" />
                      </Link>
                      {u.id !== me.id && (
                        <DeleteButton action={deleteUser} id={u.id} label={u.email} message="The account is deleted and signed out. Their bookings are kept as guest bookings." />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/users" params={{ ...filterParams, sort, dir }} />
    </>
  );
}
