import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/auth";
import { subscriberWhere, toCsv } from "@/lib/admin-filters";
import { logActivity } from "@/lib/audit";

/** CSV export of newsletter subscribers. Staff only. */
export async function GET(request) {
  const user = await getCurrentUser();
  if (!isStaff(user)) return new Response("Forbidden", { status: user ? 403 : 401 });
  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const { where } = subscriberWhere(sp);
  const rows = await prisma.subscriber.findMany({ where, orderBy: { createdAt: "desc" }, take: 50000 });
  const csv = toCsv(rows, [
    { label: "Email", value: (r) => r.email },
    { label: "Source", value: (r) => r.source },
    { label: "Subscribed (UTC)", value: (r) => r.createdAt.toISOString() },
  ]);
  await logActivity({ actorId: user.id, action: "subscriber.exported", entity: "Subscriber", summary: `Exported ${rows.length} subscribers to CSV` });
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="travify-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
