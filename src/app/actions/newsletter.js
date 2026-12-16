"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { parseForm, subscribeSchema } from "@/lib/validation";
import { ipLimit, rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { logActivity } from "@/lib/audit";

const SUCCESS = "Thanks! You're on the list — we'll be in touch with trips and travel info.";

export async function subscribeAction(_prevState, formData) {
  const parsed = parseForm(subscribeSchema, formData);
  if (!parsed.success) {
    return { ok: false, error: parsed.fieldErrors.email || "Enter a valid email address.", email: parsed.values.email };
  }
  const ip = await getClientIp();
  const limit = await rateLimit(`subscribe:ip:${ip}`, ipLimit(10), 60 * 60);
  if (!limit.ok) {
    return { ok: false, error: "Too many attempts. Please try again later.", email: parsed.values.email };
  }

  try {
    const sub = await prisma.subscriber.create({ data: { email: parsed.data.email, source: "footer" }, select: { id: true } });
    await logActivity({ action: "subscriber.created", entity: "Subscriber", entityId: sub.id, summary: `New subscriber ${parsed.data.email}` });
  } catch (error) {
    // Already subscribed: respond with the same message so the form does not reveal who is on the list.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }
  return { ok: true, message: SUCCESS };
}
