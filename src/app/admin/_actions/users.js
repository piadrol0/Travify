"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, userCreateSchema, userUpdateSchema } from "@/lib/validation";
import { formError, getActor } from "@/lib/admin-actions";
import { hashPassword } from "@/lib/password";
import { revokeUserSessions } from "@/lib/session";
import { logActivity } from "@/lib/audit";
import { ROLE_LABELS } from "@/lib/constants";

async function activeAdminCount(excludeId) {
  return prisma.user.count({ where: { role: "ADMIN", isActive: true, id: { not: excludeId } } });
}

export async function createUser(_prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return formError(error);
  const parsed = parseForm(userCreateSchema, formData);
  const values = { ...parsed.values, password: "" };
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values };
  const { name, email, role, password } = parsed.data;
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return { ok: false, fieldErrors: { email: "A user with this email already exists." }, values };
  }
  const created = await prisma.user.create({ data: { name, email, role, passwordHash: await hashPassword(password) }, select: { id: true } });
  await logActivity({ actorId: user.id, action: "user.created", entity: "User", entityId: created.id, summary: `Created ${ROLE_LABELS[role].toLowerCase()} account for ${email}` });
  revalidatePath("/admin/users");
  redirect("/admin/users?notice=created");
}

export async function updateUser(id, _prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return formError(error);
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, role: true, isActive: true } });
  if (!target) return formError("This user no longer exists.");
  const parsed = parseForm(userUpdateSchema, formData);
  const values = { ...parsed.values, newPassword: "" };
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values };
  const { name, role, isActive, newPassword } = parsed.data;

  const isSelf = id === user.id;
  if (isSelf && (role !== target.role || !isActive)) {
    return { ok: false, error: "You can't change your own role or deactivate your own account.", values };
  }
  const losesAdmin = target.role === "ADMIN" && target.isActive && (role !== "ADMIN" || !isActive);
  if (losesAdmin && (await activeAdminCount(id)) === 0) {
    return { ok: false, error: "At least one active administrator is required.", values };
  }

  const data = { name, role, isActive };
  if (newPassword) data.passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id }, data });

  const securityChange = role !== target.role || isActive !== target.isActive || Boolean(newPassword);
  if (securityChange && !isSelf) await revokeUserSessions(id);

  const changes = [];
  if (role !== target.role) changes.push(`role ${ROLE_LABELS[target.role]} → ${ROLE_LABELS[role]}`);
  if (isActive !== target.isActive) changes.push(isActive ? "reactivated" : "deactivated");
  if (newPassword) changes.push("password reset");
  await logActivity({
    actorId: user.id,
    action: "user.updated",
    entity: "User",
    entityId: id,
    summary: `Updated ${target.email}${changes.length ? ` (${changes.join(", ")})` : ""}`,
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?notice=updated");
}

export async function deleteUser(_prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  if (id === user.id) return { ok: false, error: "You can't delete your own account." };
  const target = await prisma.user.findUnique({ where: { id }, select: { email: true, role: true, isActive: true } });
  if (!target) return { ok: false, error: "This user no longer exists." };
  if (target.role === "ADMIN" && target.isActive && (await activeAdminCount(id)) === 0) {
    return { ok: false, error: "At least one active administrator is required." };
  }
  await prisma.user.delete({ where: { id } });
  await logActivity({ actorId: user.id, action: "user.deleted", entity: "User", entityId: id, summary: `Deleted account ${target.email}` });
  revalidatePath("/admin/users");
  return { ok: true };
}
