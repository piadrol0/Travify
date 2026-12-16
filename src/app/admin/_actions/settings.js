"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseForm, settingsSchema } from "@/lib/validation";
import { formError, getActor } from "@/lib/admin-actions";
import { logActivity } from "@/lib/audit";
import { TAGS } from "@/lib/cache-tags";

export async function updateSettings(_prev, formData) {
  const { user, error } = await getActor("admin");
  if (error) return formError(error);
  const parsed = parseForm(settingsSchema, formData);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  const d = parsed.data;
  const data = {
    contactEmail: d.contactEmail,
    contactPhone: d.contactPhone,
    contactAddress: d.contactAddress,
    facebookUrl: d.facebookUrl ?? null,
    twitterUrl: d.twitterUrl ?? null,
    instagramUrl: d.instagramUrl ?? null,
    linkedinUrl: d.linkedinUrl ?? null,
  };
  await prisma.siteSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  await logActivity({ actorId: user.id, action: "settings.updated", entity: "SiteSettings", entityId: "1", summary: "Updated site settings" });
  updateTag(TAGS.settings);
  revalidatePath("/admin/settings");
  redirect("/admin/settings?notice=saved");
}
