"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { orderUpdateSchema, parseForm } from "@/lib/validation";
import { formError, getActor } from "@/lib/admin-actions";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { ORDER_STATUS_LABELS } from "@/lib/constants";

const CUSTOMER_MESSAGES = {
  PENDING: "Your order is being reviewed by our team.",
  CONFIRMED: "Your order is confirmed. Check your email for payment and delivery details.",
  SHIPPED: "Your order is on its way.",
  CANCELLED: "Your order was cancelled. Contact us if you have any questions.",
};

export async function updateOrder(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const order = await prisma.order.findUnique({ where: { id }, select: { id: true, status: true, reference: true, userId: true } });
  if (!order) return formError("This order no longer exists.");
  const parsed = parseForm(orderUpdateSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };

  const { status, adminNote } = parsed.data;
  await prisma.order.update({ where: { id }, data: { status, adminNote: adminNote ?? null } });

  if (status !== order.status) {
    await logActivity({
      actorId: user.id,
      action: "order.status_changed",
      entity: "Order",
      entityId: id,
      summary: `${order.reference}: ${ORDER_STATUS_LABELS[order.status]} → ${ORDER_STATUS_LABELS[status]}`,
    });
    await notifyUser(order.userId, {
      title: `Order ${ORDER_STATUS_LABELS[status].toLowerCase()}`,
      body: `${order.reference}. ${CUSTOMER_MESSAGES[status]}`,
      link: `/orders/${order.reference}`,
    });
  } else {
    await logActivity({ actorId: user.id, action: "order.updated", entity: "Order", entityId: id, summary: `Updated notes on ${order.reference}` });
  }
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin");
  redirect(`/admin/orders/${id}?notice=updated`);
}

/** Delete from the detail page (administrators only), then go back to the list. */
export async function deleteOrderAndReturn(_prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const order = await prisma.order.findUnique({ where: { id }, select: { reference: true } });
  if (!order) return { ok: false, error: "This order no longer exists." };
  await prisma.order.delete({ where: { id } });
  await logActivity({ actorId: user.id, action: "order.deleted", entity: "Order", entityId: id, summary: `Deleted order ${order.reference}` });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect("/admin/orders?notice=deleted");
}
