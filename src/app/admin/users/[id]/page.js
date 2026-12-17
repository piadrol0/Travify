import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminForm from "@/components/admin/AdminForm";
import ResetLinkPanel from "@/components/admin/ResetLinkPanel";
import styles from "@/components/admin/Admin.module.css";
import { userEditFields } from "@/components/admin/form-configs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime, relativeTime } from "@/lib/format";
import { updateUser } from "../../_actions/users";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params }) {
  const me = await requireAdmin("/admin/users");
  const { id } = await params;
  const u = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      lastLoginAt: true,
      _count: { select: { bookings: true, sessions: true } },
      resetRequests: { where: { resolvedAt: null }, orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
    },
  });
  if (!u) notFound();
  const openRequest = u.resetRequests[0];

  return (
    <>
      <PageHeader title={u.name} subtitle={u.email} crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/users", label: "Users" }, { label: u.name }]} />
      {openRequest && (
        <div className={styles.callout} role="status">
          <p>
            <strong>Password reset requested</strong> {relativeTime(openRequest.createdAt)}. Confirm it&apos;s really them (for example by replying from the
            email on file), then create a reset link below.
          </p>
        </div>
      )}
      <div className={styles.grid3}>
        <AdminForm action={updateUser.bind(null, u.id)} fields={userEditFields} initial={{ name: u.name, role: u.role, isActive: u.isActive }} submitLabel="Save changes" cancelHref="/admin/users">
          {u.id === me.id && (
            <p className="tv-alert tv-alert-info" style={{ marginTop: 16 }}>
              This is your own account: you can change your name and password, but not your role or status.
            </p>
          )}
        </AdminForm>
        <div className={styles.stack}>
          <section className={styles.card} aria-labelledby="reset-title">
            <h2 id="reset-title" className={styles.cardTitle}>
              Password reset link
            </h2>
            <p className={styles.subtitle} style={{ marginTop: -8, marginBottom: 16 }}>
              Creates a one-time link (valid 24 hours) that lets {u.name.split(" ")[0]} choose a new password. Older links stop working.
            </p>
            <ResetLinkPanel userId={u.id} disabled={!u.isActive} />
          </section>
          <section className={styles.card} aria-labelledby="user-facts">
            <h2 id="user-facts" className={styles.cardTitle}>
              Account
            </h2>
            <dl className={styles.definition} style={{ gridTemplateColumns: "120px minmax(0,1fr)" }}>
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
      </div>
    </>
  );
}
