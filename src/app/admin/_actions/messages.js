"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getActor } from "@/lib/admin-actions";
import { logActivity } from "@/lib/audit";

/** Mark a contact message as handled, or reopen it. */
export async function setMessageHandled(formData) {
  const { user, error } = await getActor();
  if (error) redirect("/login?next=/admin/messages");
  const id = String(formData.get("id") || "");
  const handled = formData.get("handled") === "yes";
  const message = await prisma.message.findUnique({ where: { id }, select: { name: true, handledAt: true } });
  if (!message) redirect("/admin/messages");
  await prisma.message.update({ where: { id }, data: handled ? { handledAt: new Date(), handledById: user.id } : { handledAt: null, handledById: null } });
  await logActivity({
    actorId: user.id,
    action: handled ? "message.handled" : "message.reopened",
    entity: "Message",
    entityId: id,
    summary: `${handled ? "Marked as handled" : "Reopened"}: message from ${message.name}`,
  });
  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${id}`);
  revalidatePath("/admin");
  redirect(handled ? "/admin/messages?notice=saved" : `/admin/messages/${id}?notice=saved`);
}

/** Delete from the detail page (administrators only), then go back to the inbox. */
export async function deleteMessageAndReturn(_prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const message = await prisma.message.findUnique({ where: { id }, select: { name: true } });
  if (!message) return { ok: false, error: "This message no longer exists." };
  await prisma.message.delete({ where: { id } });
  await logActivity({ actorId: user.id, action: "message.deleted", entity: "Message", entityId: id, summary: `Deleted message from ${message.name}` });
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages?notice=deleted");
}
