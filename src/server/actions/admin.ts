"use server";

import { requireAdmin } from "../auth";
import { bookingTitle, type Booking } from "../bookings";
import { query, run } from "../db";
import { notify } from "../notifications";
import { refreshPersonalPages } from "../refresh";

export async function decideBooking(formData: FormData) {
  await requireAdmin();
  const status = formData.get("status");
  if (status !== "confirmed" && status !== "declined") return;
  const [booking] = await query<Booking>(
    "UPDATE bookings SET status = ? WHERE ref = ? AND status = 'requested' RETURNING *",
    [status, String(formData.get("ref"))],
  );
  if (booking?.user_id) {
    const title = bookingTitle(booking);
    await notify(
      booking.user_id,
      `Booking ${booking.ref} ${status}`,
      status === "confirmed"
        ? `Your booking for ${title} is confirmed.`
        : `We can't offer ${title} on those dates. Send us a message and we'll help you find others.`,
      `/bookings/${booking.ref}`,
    );
  }
  refreshPersonalPages();
}

export async function completeOrder(formData: FormData) {
  await requireAdmin();
  const [order] = await query<{ ref: string; user_id: string | null }>(
    "UPDATE orders SET status = 'completed' WHERE ref = ? AND status = 'received' RETURNING ref, user_id",
    [String(formData.get("ref"))],
  );
  if (order?.user_id)
    await notify(order.user_id, `Order ${order.ref} completed`, "Your order is on its way.", `/orders/${order.ref}`);
  refreshPersonalPages();
}

export async function toggleMessage(formData: FormData) {
  await requireAdmin();
  await run("UPDATE messages SET handled = 1 - handled WHERE id = ?", [Number(formData.get("id"))]);
  refreshPersonalPages();
}
