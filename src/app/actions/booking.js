"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { bookingSchema, parseForm } from "@/lib/validation";
import { ipLimit, rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { generateBookingReference } from "@/lib/tokens";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { formatDate } from "@/lib/format";

/**
 * Create a booking request from the public site.
 * Bookings start as PENDING; the team confirms them from the admin panel.
 */
export async function createBookingAction(_prevState, formData) {
  const parsed = parseForm(bookingSchema, formData);
  if (!parsed.success) {
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  }
  const data = parsed.data;

  const ip = await getClientIp();
  const limit = await rateLimit(`booking:ip:${ip}`, ipLimit(8), 30 * 60);
  if (!limit.ok) {
    return { ok: false, error: "You have sent several booking requests in a short time. Please try again a little later.", values: parsed.values };
  }

  let item;
  if (data.kind === "destination") {
    item = await prisma.destination.findFirst({
      where: { id: data.itemId, published: true },
      select: { id: true, title: true, priceFrom: true },
    });
  } else {
    item = await prisma.stay.findFirst({
      where: { id: data.itemId, published: true },
      select: { id: true, name: true, pricePerNight: true },
    });
  }
  if (!item) {
    return { ok: false, error: "This trip is no longer available. Please choose another one.", values: parsed.values };
  }

  const user = await getCurrentUser();
  const isStay = data.kind === "stay";
  const itemTitle = isStay ? item.name : item.title;
  const unitPrice = isStay ? item.pricePerNight : item.priceFrom;
  const estimatedTotal = unitPrice == null ? null : isStay ? unitPrice * data.nights : unitPrice * data.guests;

  let booking;
  for (let attempt = 0; attempt < 5 && !booking; attempt++) {
    try {
      booking = await prisma.booking.create({
        data: {
          reference: generateBookingReference(),
          destinationId: isStay ? null : item.id,
          stayId: isStay ? item.id : null,
          itemTitle,
          userId: user?.id ?? null,
          fullName: data.fullName,
          email: data.email,
          phone: data.phone ?? null,
          travelDate: new Date(`${data.travelDate}T00:00:00Z`),
          guests: data.guests,
          nights: isStay ? data.nights : null,
          message: data.message ?? null,
          unitPrice,
          estimatedTotal,
        },
        select: { id: true, reference: true, travelDate: true },
      });
    } catch (error) {
      // Retry only on the (very unlikely) reference collision.
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
    }
  }
  if (!booking) {
    return { ok: false, error: "We could not save your booking. Please try again.", values: parsed.values };
  }

  await logActivity({
    actorId: user?.id ?? null,
    action: "booking.created",
    entity: "Booking",
    entityId: booking.id,
    summary: `New booking ${booking.reference} for ${itemTitle} (${data.guests} guest${data.guests > 1 ? "s" : ""})`,
  });
  if (user) {
    await notifyUser(user.id, {
      title: "Booking request received",
      body: `${itemTitle} on ${formatDate(booking.travelDate)} — reference ${booking.reference}. We'll confirm shortly.`,
      link: "/account#bookings",
    });
  }

  return {
    ok: true,
    reference: booking.reference,
    itemTitle,
    travelDate: booking.travelDate.toISOString(),
    email: data.email,
    guests: data.guests,
    nights: isStay ? data.nights : null,
    estimatedTotal,
    signedIn: Boolean(user),
  };
}
