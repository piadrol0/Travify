import "server-only";
import { prisma } from "./db.js";
import { getCurrentUser } from "./session.js";
import { isAdmin, isStaff } from "./auth.js";
import { deleteMediaByUrl, isUploadedFile, saveImageUpload } from "./media.js";
import { slugify } from "./slug.js";

/**
 * Resolve the acting user for an admin Server Action.
 * Returns { user } or { error } (never throws), so actions can return the error to the form.
 */
export async function getActor(level = "staff") {
  const user = await getCurrentUser();
  const allowed = level === "admin" ? isAdmin(user) : isStaff(user);
  if (!allowed) {
    return { error: user ? "You don't have permission to do this." : "Your session has expired. Please sign in again." };
  }
  return { user };
}

/**
 * Handle the image part of an admin form.
 * - A new upload replaces the existing image (the old upload is removed from the media store).
 * - Without an upload the existing image (read from the DB, never from the form) is kept.
 */
export async function resolveImage(formData, field, { actorId, existing = null, required = true }) {
  const file = formData.get(`${field}File`);
  if (isUploadedFile(file)) {
    const saved = await saveImageUpload(file, actorId);
    if (saved.error) return { error: saved.error };
    return { url: saved.url, previous: existing };
  }
  if (!existing && required) return { error: "Please upload an image." };
  return { url: existing };
}

/** Remove a replaced upload after the record has been saved successfully. */
export async function cleanupReplacedImage(previous, current) {
  if (previous && previous !== current) await deleteMediaByUrl(previous);
}

/**
 * Produce a unique slug for a model, based on the requested slug or the title.
 * @param {"destination"|"post"|"stay"} model
 */
export async function uniqueSlug(model, requested, title, excludeId = null) {
  const base = slugify(requested || title) || "item";
  let candidate = base;
  for (let i = 2; i < 200; i++) {
    const existing = await prisma[model].findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${i}`.slice(0, 80);
  }
  return `${base}-${Date.now()}`;
}

export function formError(message, values) {
  return { ok: false, error: message, values };
}
