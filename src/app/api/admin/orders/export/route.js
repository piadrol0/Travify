import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/auth";
import { orderWhere, toCsv } from "@/lib/admin-filters";
import { logActivity } from "@/lib/audit";

/** CSV export of shop orders (respects the list filters), one row per order. Staff only. */
export async function GET(request) {
  const user = await getCurrentUser();
  if (!isStaff(user)) return new Response("Forbidden", { status: user ? 403 : 401 });
  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const { where } = orderWhere(sp);
  const rows = await prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 10000, include: { items: { orderBy: { id: "asc" } } } });
  const csv = toCsv(rows, [
    { label: "Reference", value: (r) => r.reference },
    { label: "Status", value: (r) => r.status },
    { label: "Items", value: (r) => r.items.map((i) => `${i.quantity} x ${i.name}`).join("; ") },
    { label: "Items total (USD)", value: (r) => r.subtotal },
    { label: "Name", value: (r) => r.fullName },
    { label: "Email", value: (r) => r.email },
    { label: "Phone", value: (r) => r.phone },
    { label: "Delivery address", value: (r) => r.address },
    { label: "Note", value: (r) => r.note },
    { label: "Internal note", value: (r) => r.adminNote },
    { label: "Placed (UTC)", value: (r) => r.createdAt.toISOString() },
  ]);
  await logActivity({ actorId: user.id, action: "order.exported", entity: "Order", summary: `Exported ${rows.length} orders to CSV` });
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="travify-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
