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
  const pendingCount = await prisma.booking.count({ where: { status: "PENDING" } });
  return (
    <AdminShell user={user} pendingCount={pendingCount}>
      {children}
    </AdminShell>
  );
}
