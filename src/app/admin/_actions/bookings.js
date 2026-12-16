"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { bookingUpdateSchema, parseForm } from "@/lib/validation";
import { formError, getActor } from "@/lib/admin-actions";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";

const CUSTOMER_MESSAGES = {
  CONFIRMED: "Great news — your trip is confirmed. Check your email for the details.",
  CANCELLED: "Your booking request was cancelled. Contact us if you have any questions.",
  COMPLETED: "We hope you enjoyed your trip! Thanks for travelling with Travify.",
  PENDING: "Your booking is being reviewed by our team.",
};

export async function updateBooking(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const booking = await prisma.booking.findUnique({
    where: { id },
    select: { id: true, status: true, reference: true, itemTitle: true, travelDate: true, userId: true },
  });
  if (!booking) return formError("This booking no longer exists.");
  const parsed = parseForm(bookingUpdateSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };

  const { status, adminNote } = parsed.data;
  await prisma.booking.update({ where: { id }, data: { status, adminNote: adminNote ?? null } });

  if (status !== booking.status) {
    await logActivity({
      actorId: user.id,
      action: "booking.status_changed",
      entity: "Booking",
      entityId: id,
      summary: `${booking.reference}: ${STATUS_LABELS[booking.status]} → ${STATUS_LABELS[status]}`,
    });
    await notifyUser(booking.userId, {
      title: `Booking ${STATUS_LABELS[status].toLowerCase()}`,
      body: `${booking.itemTitle} on ${formatDate(booking.travelDate)} (${booking.reference}). ${CUSTOMER_MESSAGES[status]}`,
      link: "/account#bookings",
    });
  } else {
    await logActivity({ actorId: user.id, action: "booking.updated", entity: "Booking", entityId: id, summary: `Updated notes on ${booking.reference}` });
  }
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin");
  redirect(`/admin/bookings/${id}?notice=updated`);
}

export async function deleteBooking(_prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const booking = await prisma.booking.findUnique({ where: { id }, select: { reference: true, itemTitle: true } });
  if (!booking) return { ok: false, error: "This booking no longer exists." };
  await prisma.booking.delete({ where: { id } });
  await logActivity({ actorId: user.id, action: "booking.deleted", entity: "Booking", entityId: id, summary: `Deleted booking ${booking.reference} (${booking.itemTitle})` });
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  return { ok: true };
}

/** Delete from the detail page, then go back to the list. */
export async function deleteBookingAndReturn(prev, formData) {
  const result = await deleteBooking(prev, formData);
  if (!result.ok) return result;
  redirect("/admin/bookings?notice=deleted");
}
