import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import styles from "@/components/admin/Admin.module.css";
import { userEditFields } from "@/components/admin/form-configs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { updateUser } from "../../_actions/users";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params }) {
  const me = await requireAdmin("/admin/users");
  const { id } = await params;
  const u = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, lastLoginAt: true, _count: { select: { bookings: true, sessions: true } } },
  });
  if (!u) notFound();
  return (
    <>
      <PageHeader title={u.name} subtitle={u.email} crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/users", label: "Users" }, { label: u.name }]} />
      <div className={styles.grid3}>
        <AdminForm
          action={updateUser.bind(null, u.id)}
          fields={userEditFields}
          initial={{ name: u.name, role: u.role, isActive: u.isActive }}
          submitLabel="Save changes"
          cancelHref="/admin/users"
        >
          {u.id === me.id && (
            <p className="tv-alert tv-alert-info" style={{ marginTop: 16 }}>
              This is your own account: you can change your name and password, but not your role or status.
            </p>
          )}
        </AdminForm>
        <section className={styles.card} aria-labelledby="user-facts">
          <h2 id="user-facts" className={styles.cardTitle}>
            Account
          </h2>
          <dl className={styles.definition} style={{ gridTemplateColumns: "110px minmax(0,1fr)" }}>
            <dt>Joined</dt>
            <dd>{formatDateTime(u.createdAt)}</dd>
            <dt>Last sign-in</dt>
            <dd>{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}</dd>
            <dt>Bookings</dt>
            <dd>{u._count.bookings}</dd>
            <dt>Active sessions</dt>
            <dd>{u._count.sessions}</dd>
          </dl>
        </section>
      </div>
    </>
  );
}
