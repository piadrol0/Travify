"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { messageSchema, parseForm } from "@/lib/validation";
import { ipLimit, rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { logActivity } from "@/lib/audit";
import { MESSAGE_TOPIC_LABELS } from "@/lib/constants";

/** Save a message from the contact page for the team's inbox in the admin panel. */
export async function sendMessageAction(_prevState, formData) {
  // Hidden field that people never see; automated form fillers often complete it.
  if (String(formData.get("website") || "").trim()) {
    return { ok: true, email: String(formData.get("email") || "") };
  }
  const parsed = parseForm(messageSchema, formData);
  if (!parsed.success) {
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  }
  const data = parsed.data;

  const ip = await getClientIp();
  const limit = await rateLimit(`message:ip:${ip}`, ipLimit(5), 30 * 60);
  if (!limit.ok) {
    return { ok: false, error: "You have sent several messages in a short time. Please try again a little later.", values: parsed.values };
  }

  const user = await getCurrentUser();
  const message = await prisma.message.create({
    data: {
      topic: data.topic,
      name: data.name,
      email: data.email,
      reference: data.reference ?? null,
      body: data.body,
      userId: user?.id ?? null,
    },
    select: { id: true },
  });
  await logActivity({
    actorId: user?.id ?? null,
    action: "message.received",
    entity: "Message",
    entityId: message.id,
    summary: `Message from ${data.name}: ${MESSAGE_TOPIC_LABELS[data.topic]}${data.reference ? ` (${data.reference})` : ""}`,
  });
  return { ok: true, email: data.email };
}
