"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { createSession, getCurrentUser, revokeUserSessions } from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/password";
import { changePasswordSchema, parseForm, profileSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { formatDate } from "@/lib/format";

export async function updateProfileAction(_prev, formData) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  const parsed = parseForm(profileSchema, formData);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.fieldErrors };
  await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function changePasswordAction(_prev, formData) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  const limit = await rateLimit(`password:user:${user.id}`, 5, 15 * 60);
  if (!limit.ok) return { ok: false, error: "Too many attempts. Please try again later." };

  const parsed = parseForm(changePasswordSchema, formData);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.fieldErrors };
  const row = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!row || !(await verifyPassword(parsed.data.currentPassword, row.passwordHash))) {
    return { ok: false, fieldErrors: { currentPassword: "Current password is incorrect." } };
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.newPassword) } });
  // Sign out every other device, keep this one signed in with a fresh session.
  await revokeUserSessions(user.id);
  await createSession(user.id);
  await logActivity({ actorId: user.id, action: "user.password_changed", entity: "User", entityId: user.id, summary: `${user.name} changed their password` });
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

export async function cancelMyBookingAction(_prev, formData) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  const id = String(formData.get("bookingId") || "");
  const booking = await prisma.booking.findFirst({
    where: { id, userId: user.id },
    select: { id: true, status: true, reference: true, itemTitle: true, travelDate: true },
  });
  if (!booking) return { ok: false, error: "Booking not found." };
  if (booking.status !== "PENDING") return { ok: false, error: "Only pending requests can be cancelled online. Please contact us." };

  await prisma.booking.update({ where: { id: booking.id }, data: { status: "CANCELLED" } });
  await logActivity({
    actorId: user.id,
    action: "booking.cancelled_by_customer",
    entity: "Booking",
    entityId: booking.id,
    summary: `${user.name} cancelled ${booking.reference} (${booking.itemTitle})`,
  });
  await notifyUser(user.id, {
    title: "Booking cancelled",
    body: `${booking.itemTitle} on ${formatDate(booking.travelDate)} (${booking.reference}) was cancelled.`,
    link: "/account#bookings",
  });
  revalidatePath("/account");
  return { ok: true };
}

export async function markNotificationsReadAction() {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  await prisma.notification.updateMany({ where: { userId: user.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/account");
  return { ok: true };
}
