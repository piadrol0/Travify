import "server-only";
import { prisma } from "../db.js";

const DAY = 24 * 60 * 60 * 1000;

/** Bookings per UTC day for the last `days` days (zero-filled). */
async function bookingsPerDay(days) {
  const since = new Date(Date.now() - (days - 1) * DAY);
  since.setUTCHours(0, 0, 0, 0);
  const rows = await prisma.$queryRaw`
    SELECT to_char(date_trunc('day', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
    FROM "Booking"
    WHERE "createdAt" >= ${since}
    GROUP BY 1`;
  const map = new Map(rows.map((r) => [r.day, r.count]));
  const series = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since.getTime() + i * DAY).toISOString().slice(0, 10);
    series.push({ day: d, count: map.get(d) || 0 });
  }
  return series;
}

export async function getDashboardData() {
  const now = Date.now();
  const last30 = new Date(now - 30 * DAY);
  const prev30 = new Date(now - 60 * DAY);

  const dbStart = Date.now();
  await prisma.$queryRaw`SELECT 1`;
  const dbLatency = Date.now() - dbStart;

  const [
    bookingsTotal,
    bookings30,
    bookingsPrev30,
    statusGroups,
    revenue,
    subscribersTotal,
    subscribers30,
    travellers,
    travellers30,
    destinations,
    destinationsPublished,
    postsPublished,
    staysPublished,
    testimonialsPublished,
    topItems,
    recentBookings,
    recentActivity,
    series,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { createdAt: { gte: last30 } } }),
    prisma.booking.count({ where: { createdAt: { gte: prev30, lt: last30 } } }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.booking.aggregate({ where: { status: { in: ["CONFIRMED", "COMPLETED"] } }, _sum: { estimatedTotal: true } }),
    prisma.subscriber.count(),
    prisma.subscriber.count({ where: { createdAt: { gte: last30 } } }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({ where: { role: "USER", createdAt: { gte: last30 } } }),
    prisma.destination.count(),
    prisma.destination.count({ where: { published: true } }),
    prisma.post.count({ where: { published: true } }),
    prisma.stay.count({ where: { published: true } }),
    prisma.testimonial.count({ where: { published: true } }),
    prisma.booking.groupBy({ by: ["itemTitle"], _count: { _all: true }, orderBy: { _count: { itemTitle: "desc" } }, take: 5 }),
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, reference: true, fullName: true, itemTitle: true, travelDate: true, status: true, createdAt: true, estimatedTotal: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, summary: true, action: true, createdAt: true, actor: { select: { name: true } } },
    }),
    bookingsPerDay(30),
  ]);
  const openResets = await prisma.passwordResetRequest.findMany({
    where: { resolvedAt: null },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, createdAt: true, user: { select: { id: true, name: true, email: true } } },
  });

  const byStatus = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));
  return {
    dbLatency,
    bookings: {
      total: bookingsTotal,
      last30: bookings30,
      prev30: bookingsPrev30,
      pending: byStatus.PENDING || 0,
      byStatus,
      revenue: revenue._sum.estimatedTotal || 0,
    },
    subscribers: { total: subscribersTotal, last30: subscribers30 },
    travellers: { total: travellers, last30: travellers30 },
    content: { destinations, destinationsPublished, postsPublished, staysPublished, testimonialsPublished },
    topItems: topItems.map((t) => ({ title: t.itemTitle, count: t._count._all })),
    recentBookings,
    recentActivity,
    series,
    openResets,
  };
}

/** Every country used by a destination or a stay (published or not), A to Z, for the admin forms' suggestions. */
export async function destinationCountries() {
  const [destinations, stays] = await Promise.all([
    prisma.destination.findMany({ distinct: ["country"], select: { country: true } }),
    prisma.stay.findMany({ select: { location: true } }),
  ]);
  const names = new Set(destinations.map((d) => d.country.trim()));
  for (const s of stays) {
    const last = s.location.split(",").pop()?.trim();
    if (last) names.add(last);
  }
  return [...names].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
