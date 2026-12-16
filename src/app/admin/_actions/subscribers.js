"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getActor } from "@/lib/admin-actions";
import { logActivity } from "@/lib/audit";

export async function deleteSubscriber(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const sub = await prisma.subscriber.findUnique({ where: { id }, select: { email: true } });
  if (!sub) return { ok: false, error: "This subscriber no longer exists." };
  await prisma.subscriber.delete({ where: { id } });
  await logActivity({ actorId: user.id, action: "subscriber.deleted", entity: "Subscriber", entityId: id, summary: `Removed subscriber ${sub.email}` });
  revalidatePath("/admin/subscribers");
  return { ok: true };
}
