import "server-only";
import { prisma } from "./db.js";
import { generateToken, sha256 } from "./tokens.js";

export const RESET_LINK_TTL_HOURS = 24;

/** Create a one-time reset token for a user. Returns the plain token (shown once). */
export async function createResetToken(userId, createdById) {
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + RESET_LINK_TTL_HOURS * 3600 * 1000);
  // Older unused links stop working as soon as a new one is issued.
  await prisma.passwordResetToken.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } });
  await prisma.passwordResetToken.create({ data: { userId, tokenHash: sha256(token), expiresAt, createdById: createdById || null } });
  await prisma.passwordResetRequest.updateMany({ where: { userId, resolvedAt: null }, data: { resolvedAt: new Date() } });
  return { token, expiresAt };
}

/** Look up a valid (unused, unexpired, active user) reset token. */
export async function findValidResetToken(token) {
  if (typeof token !== "string" || token.length < 20 || token.length > 200) return null;
  const row = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: sha256(token) },
    select: { id: true, expiresAt: true, usedAt: true, user: { select: { id: true, name: true, email: true, isActive: true } } },
  });
  if (!row || row.usedAt || row.expiresAt.getTime() <= Date.now() || !row.user.isActive) return null;
  return row;
}
