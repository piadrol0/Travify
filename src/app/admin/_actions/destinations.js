"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { destinationSchema, parseForm } from "@/lib/validation";
import { cleanupReplacedImage, formError, getActor, resolveImage, uniqueSlug } from "@/lib/admin-actions";
import { deleteMediaByUrl } from "@/lib/media";
import { logActivity } from "@/lib/audit";
import { TAGS } from "@/lib/cache-tags";

async function slugTaken(slug, excludeId) {
  if (!slug) return false;
  const found = await prisma.destination.findUnique({ where: { slug }, select: { id: true } });
  return Boolean(found && found.id !== excludeId);
}

function toData(d) {
  return {
    title: d.title,
    location: d.location,
    country: d.country,
    landscape: d.landscape,
    summary: d.summary,
    description: d.description,
    highlights: d.highlights,
    priceFrom: d.priceFrom ?? null,
    durationDays: d.durationDays ?? null,
    imageAlt: d.imageAlt ?? null,
    featured: d.featured,
    published: d.published,
    sortOrder: d.sortOrder,
  };
}

function refresh() {
  updateTag(TAGS.destinations);
  revalidatePath("/admin/destinations");
  revalidatePath("/admin");
}

export async function createDestination(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const parsed = parseForm(destinationSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await slugTaken(parsed.data.slug)) {
    return { ok: false, fieldErrors: { slug: "This slug is already used by another destination." }, values: parsed.values };
  }
  const image = await resolveImage(formData, "image", { actorId: user.id });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };

  const slug = await uniqueSlug("destination", parsed.data.slug, parsed.data.title);
  const created = await prisma.destination.create({ data: { ...toData(parsed.data), slug, image: image.url }, select: { id: true } });
  await logActivity({ actorId: user.id, action: "destination.created", entity: "Destination", entityId: created.id, summary: `Created destination “${parsed.data.title}”` });
  refresh();
  redirect("/admin/destinations?notice=created");
}

export async function updateDestination(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const existing = await prisma.destination.findUnique({ where: { id }, select: { id: true, image: true, slug: true } });
  if (!existing) return formError("This destination no longer exists.");
  const parsed = parseForm(destinationSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await slugTaken(parsed.data.slug, id)) {
    return { ok: false, fieldErrors: { slug: "This slug is already used by another destination." }, values: parsed.values };
  }
  const image = await resolveImage(formData, "image", { actorId: user.id, existing: existing.image });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };

  const slug = parsed.data.slug || existing.slug;
  await prisma.destination.update({ where: { id }, data: { ...toData(parsed.data), slug, image: image.url } });
  await cleanupReplacedImage(image.previous, image.url);
  await logActivity({ actorId: user.id, action: "destination.updated", entity: "Destination", entityId: id, summary: `Updated destination “${parsed.data.title}”` });
  refresh();
  redirect("/admin/destinations?notice=updated");
}

export async function deleteDestination(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const existing = await prisma.destination.findUnique({ where: { id }, select: { id: true, title: true, image: true } });
  if (!existing) return { ok: false, error: "This destination no longer exists." };
  // Bookings keep their snapshot (itemTitle); the relation is set to NULL by the schema.
  await prisma.destination.delete({ where: { id } });
  await deleteMediaByUrl(existing.image);
  await logActivity({ actorId: user.id, action: "destination.deleted", entity: "Destination", entityId: id, summary: `Deleted destination “${existing.title}”` });
  refresh();
  return { ok: true };
}
