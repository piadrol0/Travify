"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, testimonialSchema } from "@/lib/validation";
import { cleanupReplacedImage, formError, getActor, resolveImage } from "@/lib/admin-actions";
import { deleteMediaByUrl } from "@/lib/media";
import { logActivity } from "@/lib/audit";
import { TAGS } from "@/lib/cache-tags";

function toData(d) {
  return { quote: d.quote, author: d.author, role: d.role ?? null, rating: d.rating, published: d.published, sortOrder: d.sortOrder };
}

function refresh() {
  updateTag(TAGS.testimonials);
  revalidatePath("/admin/testimonials");
}

export async function createTestimonial(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const parsed = parseForm(testimonialSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  const avatar = await resolveImage(formData, "avatar", { actorId: user.id, required: false });
  if (avatar.error) return { ok: false, fieldErrors: { avatar: avatar.error }, values: parsed.values };
  const created = await prisma.testimonial.create({ data: { ...toData(parsed.data), avatar: avatar.url }, select: { id: true } });
  await logActivity({ actorId: user.id, action: "testimonial.created", entity: "Testimonial", entityId: created.id, summary: `Added testimonial by ${parsed.data.author}` });
  refresh();
  redirect("/admin/testimonials?notice=created");
}

export async function updateTestimonial(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const existing = await prisma.testimonial.findUnique({ where: { id }, select: { avatar: true } });
  if (!existing) return formError("This testimonial no longer exists.");
  const parsed = parseForm(testimonialSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  const avatar = await resolveImage(formData, "avatar", { actorId: user.id, existing: existing.avatar, required: false });
  if (avatar.error) return { ok: false, fieldErrors: { avatar: avatar.error }, values: parsed.values };
  await prisma.testimonial.update({ where: { id }, data: { ...toData(parsed.data), avatar: avatar.url } });
  await cleanupReplacedImage(avatar.previous, avatar.url);
  await logActivity({ actorId: user.id, action: "testimonial.updated", entity: "Testimonial", entityId: id, summary: `Updated testimonial by ${parsed.data.author}` });
  refresh();
  redirect("/admin/testimonials?notice=updated");
}

export async function deleteTestimonial(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const existing = await prisma.testimonial.findUnique({ where: { id }, select: { author: true, avatar: true } });
  if (!existing) return { ok: false, error: "This testimonial no longer exists." };
  await prisma.testimonial.delete({ where: { id } });
  await deleteMediaByUrl(existing.avatar);
  await logActivity({ actorId: user.id, action: "testimonial.deleted", entity: "Testimonial", entityId: id, summary: `Deleted testimonial by ${existing.author}` });
  refresh();
  return { ok: true };
}
