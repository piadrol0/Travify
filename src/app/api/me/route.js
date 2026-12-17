import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { getCart } from "@/lib/cart";

const noStore = { "Cache-Control": "private, no-store" };

/** Signed-in user summary, latest notifications and cart size for the header (fetched client-side). */
export async function GET() {
  const [user, cart] = await Promise.all([getCurrentUser(), getCart()]);
  const cartCount = cart.count;
  if (!user) {
    return Response.json({ user: null, unread: 0, notifications: [], cartCount }, { headers: noStore });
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
    { user: { name: user.name, email: user.email, role: user.role }, unread, notifications, cartCount },
    { headers: noStore }
  );
}
