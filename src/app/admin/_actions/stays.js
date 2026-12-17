"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, staySchema } from "@/lib/validation";
import { cleanupReplacedImage, formError, getActor, resolveImage, uniqueSlug } from "@/lib/admin-actions";
import { deleteMediaByUrl } from "@/lib/media";
import { logActivity } from "@/lib/audit";
import { TAGS } from "@/lib/cache-tags";

function toData(d) {
  return {
    code: d.code,
    name: d.name,
    location: d.location,
    description: d.description,
    details: d.details ?? "",
    amenities: d.amenities,
    maxGuests: d.maxGuests ?? null,
    pricePerNight: d.pricePerNight ?? null,
    imageAlt: d.imageAlt ?? null,
    published: d.published,
    sortOrder: d.sortOrder,
  };
}

async function slugTaken(slug, excludeId) {
  if (!slug) return false;
  const found = await prisma.stay.findUnique({ where: { slug }, select: { id: true } });
  return Boolean(found && found.id !== excludeId);
}

async function codeTaken(code, excludeId) {
  const found = await prisma.stay.findUnique({ where: { code }, select: { id: true } });
  return Boolean(found && found.id !== excludeId);
}

function refresh() {
  updateTag(TAGS.stays);
  revalidatePath("/admin/stays");
}

export async function createStay(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const parsed = parseForm(staySchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await codeTaken(parsed.data.code)) return { ok: false, fieldErrors: { code: "Another stay already uses this code." }, values: parsed.values };
  if (await slugTaken(parsed.data.slug)) return { ok: false, fieldErrors: { slug: "Another stay already uses this slug." }, values: parsed.values };
  const image = await resolveImage(formData, "image", { actorId: user.id });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };
  const slug = await uniqueSlug("stay", parsed.data.slug, parsed.data.name);
  const created = await prisma.stay.create({ data: { ...toData(parsed.data), slug, image: image.url }, select: { id: true } });
  await logActivity({ actorId: user.id, action: "stay.created", entity: "Stay", entityId: created.id, summary: `Created stay “${parsed.data.name}”` });
  refresh();
  redirect("/admin/stays?notice=created");
}

export async function updateStay(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const existing = await prisma.stay.findUnique({ where: { id }, select: { image: true, slug: true } });
  if (!existing) return formError("This stay no longer exists.");
  const parsed = parseForm(staySchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await codeTaken(parsed.data.code, id)) return { ok: false, fieldErrors: { code: "Another stay already uses this code." }, values: parsed.values };
  if (await slugTaken(parsed.data.slug, id)) return { ok: false, fieldErrors: { slug: "Another stay already uses this slug." }, values: parsed.values };
  const image = await resolveImage(formData, "image", { actorId: user.id, existing: existing.image });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };
  await prisma.stay.update({ where: { id }, data: { ...toData(parsed.data), slug: parsed.data.slug || existing.slug, image: image.url } });
  await cleanupReplacedImage(image.previous, image.url);
  await logActivity({ actorId: user.id, action: "stay.updated", entity: "Stay", entityId: id, summary: `Updated stay “${parsed.data.name}”` });
  refresh();
  redirect("/admin/stays?notice=updated");
}

export async function deleteStay(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const existing = await prisma.stay.findUnique({ where: { id }, select: { name: true, image: true } });
  if (!existing) return { ok: false, error: "This stay no longer exists." };
  await prisma.stay.delete({ where: { id } });
  await deleteMediaByUrl(existing.image);
  await logActivity({ actorId: user.id, action: "stay.deleted", entity: "Stay", entityId: id, summary: `Deleted stay “${existing.name}”` });
  refresh();
  return { ok: true };
}
