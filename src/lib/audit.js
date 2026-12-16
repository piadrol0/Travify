import "server-only";
import { prisma } from "./db.js";

/**
 * Record an entry in the activity log. Never throws: auditing must not break the main action.
 * @param {{ actorId?: string|null, action: string, entity: string, entityId?: string|null, summary: string }} entry
 */
export async function logActivity({ actorId = null, action, entity, entityId = null, summary }) {
  try {
    await prisma.auditLog.create({
      data: { actorId, action, entity, entityId, summary: String(summary).slice(0, 300) },
    });
  } catch (error) {
    console.error("[audit] failed to record activity", action, error);
  }
}
