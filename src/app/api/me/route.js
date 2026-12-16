import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";

const noStore = { "Cache-Control": "private, no-store" };

/** Signed-in user summary + latest notifications for the header (fetched client-side). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ user: null, unread: 0, notifications: [] }, { headers: noStore });
  }
  const [unread, notifications] = await Promise.all([
    prisma.notification.count({ where: { userId: user.id, readAt: null } }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, title: true, body: true, link: true, readAt: true, createdAt: true },
    }),
  ]);
  return Response.json(
    { user: { name: user.name, email: user.email, role: user.role }, unread, notifications },
    { headers: noStore }
  );
}
