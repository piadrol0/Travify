"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, productSchema } from "@/lib/validation";
import { cleanupReplacedImage, formError, getActor, resolveImage, uniqueSlug } from "@/lib/admin-actions";
import { deleteMediaByUrl } from "@/lib/media";
import { logActivity } from "@/lib/audit";
import { TAGS } from "@/lib/cache-tags";

function toData(d) {
  return {
    name: d.name,
    category: d.category,
    price: d.price,
    summary: d.summary,
    details: d.details,
    icon: d.icon,
    imageAlt: d.imageAlt ?? null,
    inStock: d.inStock,
    published: d.published,
    sortOrder: d.sortOrder,
  };
}

async function slugTaken(slug, excludeId) {
  if (!slug) return false;
  const found = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  return Boolean(found && found.id !== excludeId);
}

function refresh() {
  updateTag(TAGS.products);
  revalidatePath("/admin/products");
  revalidatePath("/cart");
}

export async function createProduct(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const parsed = parseForm(productSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await slugTaken(parsed.data.slug)) return { ok: false, fieldErrors: { slug: "Another product already uses this slug." }, values: parsed.values };
  const image = await resolveImage(formData, "image", { actorId: user.id, required: false });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };
  const slug = await uniqueSlug("product", parsed.data.slug, parsed.data.name);
  const created = await prisma.product.create({ data: { ...toData(parsed.data), slug, image: image.url ?? null }, select: { id: true } });
  await logActivity({ actorId: user.id, action: "product.created", entity: "Product", entityId: created.id, summary: `Created product “${parsed.data.name}”` });
  refresh();
  redirect("/admin/products?notice=created");
}

export async function updateProduct(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const existing = await prisma.product.findUnique({ where: { id }, select: { image: true, slug: true } });
  if (!existing) return formError("This product no longer exists.");
  const parsed = parseForm(productSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await slugTaken(parsed.data.slug, id)) return { ok: false, fieldErrors: { slug: "Another product already uses this slug." }, values: parsed.values };
  let image = await resolveImage(formData, "image", { actorId: user.id, existing: existing.image, required: false });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };
  // "Remove the photo" only applies when no new photo was uploaded.
  if (formData.get("removeImage") === "on" && image.url === existing.image) image = { url: null, previous: existing.image };
  await prisma.product.update({ where: { id }, data: { ...toData(parsed.data), slug: parsed.data.slug || existing.slug, image: image.url ?? null } });
  await cleanupReplacedImage(image.previous, image.url);
  await logActivity({ actorId: user.id, action: "product.updated", entity: "Product", entityId: id, summary: `Updated product “${parsed.data.name}”` });
  refresh();
  redirect("/admin/products?notice=updated");
}

export async function deleteProduct(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const existing = await prisma.product.findUnique({ where: { id }, select: { name: true, image: true } });
  if (!existing) return { ok: false, error: "This product no longer exists." };
  await prisma.product.delete({ where: { id } });
  await deleteMediaByUrl(existing.image);
  await logActivity({ actorId: user.id, action: "product.deleted", entity: "Product", entityId: id, summary: `Deleted product “${existing.name}”` });
  refresh();
  return { ok: true };
}
