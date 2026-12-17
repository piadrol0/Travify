import AdminShell from "@/components/admin/AdminShell";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata = {
  title: { default: "Admin", template: "%s · Travify Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  // Every admin page and action re-checks authorization; this guard protects the shell itself.
  const user = await requireStaff("/admin");
  const [pendingCount, resetCount, orderCount, messageCount] = await Promise.all([
    prisma.booking.count({ where: { status: "PENDING" } }),
    user.role === "ADMIN" ? prisma.passwordResetRequest.count({ where: { resolvedAt: null } }) : 0,
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.message.count({ where: { handledAt: null } }),
  ]);
  return (
    <AdminShell user={user} pendingCount={pendingCount} resetCount={resetCount} orderCount={orderCount} messageCount={messageCount}>
      {children}
    </AdminShell>
  );
}
