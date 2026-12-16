"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, postSchema } from "@/lib/validation";
import { cleanupReplacedImage, formError, getActor, resolveImage, uniqueSlug } from "@/lib/admin-actions";
import { deleteMediaByUrl } from "@/lib/media";
import { logActivity } from "@/lib/audit";
import { TAGS } from "@/lib/cache-tags";

function toData(d) {
  return {
    title: d.title,
    excerpt: d.excerpt,
    content: d.content,
    category: d.category,
    authorName: d.authorName ?? null,
    imageAlt: d.imageAlt ?? null,
    published: d.published,
    publishedAt: new Date(`${d.publishedAt}T09:00:00Z`),
  };
}

async function slugTaken(slug, excludeId) {
  if (!slug) return false;
  const found = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
  return Boolean(found && found.id !== excludeId);
}

function refresh() {
  updateTag(TAGS.posts);
  revalidatePath("/admin/posts");
}

export async function createPost(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const parsed = parseForm(postSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await slugTaken(parsed.data.slug)) return { ok: false, fieldErrors: { slug: "This slug is already used by another post." }, values: parsed.values };
  const image = await resolveImage(formData, "image", { actorId: user.id });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };
  const slug = await uniqueSlug("post", parsed.data.slug, parsed.data.title);
  const created = await prisma.post.create({ data: { ...toData(parsed.data), slug, image: image.url }, select: { id: true } });
  await logActivity({ actorId: user.id, action: "post.created", entity: "Post", entityId: created.id, summary: `Created post “${parsed.data.title}”` });
  refresh();
  redirect("/admin/posts?notice=created");
}

export async function updatePost(id, _prev, formData) {
  const { user, error } = await getActor();
  if (error) return formError(error);
  const existing = await prisma.post.findUnique({ where: { id }, select: { image: true, slug: true } });
  if (!existing) return formError("This post no longer exists.");
  const parsed = parseForm(postSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  if (await slugTaken(parsed.data.slug, id)) return { ok: false, fieldErrors: { slug: "This slug is already used by another post." }, values: parsed.values };
  const image = await resolveImage(formData, "image", { actorId: user.id, existing: existing.image });
  if (image.error) return { ok: false, fieldErrors: { image: image.error }, values: parsed.values };
  await prisma.post.update({ where: { id }, data: { ...toData(parsed.data), slug: parsed.data.slug || existing.slug, image: image.url } });
  await cleanupReplacedImage(image.previous, image.url);
  await logActivity({ actorId: user.id, action: "post.updated", entity: "Post", entityId: id, summary: `Updated post “${parsed.data.title}”` });
  refresh();
  redirect("/admin/posts?notice=updated");
}

export async function deletePost(_prev, formData) {
  const { user, error } = await getActor();
  if (error) return { ok: false, error };
  const id = String(formData.get("id") || "");
  const existing = await prisma.post.findUnique({ where: { id }, select: { title: true, image: true } });
  if (!existing) return { ok: false, error: "This post no longer exists." };
  await prisma.post.delete({ where: { id } });
  await deleteMediaByUrl(existing.image);
  await logActivity({ actorId: user.id, action: "post.deleted", entity: "Post", entityId: id, summary: `Deleted post “${existing.title}”` });
  refresh();
  return { ok: true };
}
