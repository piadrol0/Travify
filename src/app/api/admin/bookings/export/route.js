import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/auth";
import { bookingWhere, toCsv } from "@/lib/admin-filters";
import { logActivity } from "@/lib/audit";

/** CSV export of bookings (respects the list filters). Staff only. */
export async function GET(request) {
  const user = await getCurrentUser();
  if (!isStaff(user)) return new Response("Forbidden", { status: user ? 403 : 401 });
  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const { where } = bookingWhere(sp);
  const rows = await prisma.booking.findMany({ where, orderBy: { createdAt: "desc" }, take: 10000 });
  const csv = toCsv(rows, [
    { label: "Reference", value: (r) => r.reference },
    { label: "Status", value: (r) => r.status },
    { label: "Trip", value: (r) => r.itemTitle },
    { label: "Type", value: (r) => (r.stayId ? "Stay" : "Destination") },
    { label: "Guest name", value: (r) => r.fullName },
    { label: "Email", value: (r) => r.email },
    { label: "Phone", value: (r) => r.phone },
    { label: "Travel date", value: (r) => r.travelDate.toISOString().slice(0, 10) },
    { label: "Guests", value: (r) => r.guests },
    { label: "Nights", value: (r) => r.nights },
    { label: "Estimated total (USD)", value: (r) => r.estimatedTotal },
    { label: "Message", value: (r) => r.message },
    { label: "Internal note", value: (r) => r.adminNote },
    { label: "Received (UTC)", value: (r) => r.createdAt.toISOString() },
  ]);
  await logActivity({ actorId: user.id, action: "booking.exported", entity: "Booking", summary: `Exported ${rows.length} bookings to CSV` });
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="travify-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
