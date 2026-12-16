import "server-only";
import { prisma } from "./db.js";

/** Create an in-app notification for a user. Never throws. */
export async function notifyUser(userId, { title, body, link = null }) {
  if (!userId) return;
  try {
    await prisma.notification.create({ data: { userId, title, body, link } });
  } catch (error) {
    console.error("[notify] failed to create notification", error);
  }
}
