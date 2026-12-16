import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "./db.js";
import { generateToken, sha256 } from "./tokens.js";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "./session-cookie.js";
import { getClientIp, getUserAgent } from "./request.js";

function cookieOptions(expires) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  };
}

/** Create a DB session for the user and set the session cookie. Server Actions / Route Handlers only. */
export async function createSession(userId) {
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await prisma.session.create({
    data: {
      tokenHash: sha256(token),
      userId,
      expiresAt,
      ip: await getClientIp(),
      userAgent: await getUserAgent(),
    },
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions(expiresAt));
}

/** Delete the current session (if any) and clear the cookie. */
export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }
  store.delete(SESSION_COOKIE);
}

/** Revoke every session of a user (password change, role change, deactivation). */
export async function revokeUserSessions(userId) {
  await prisma.session.deleteMany({ where: { userId } });
}

/**
 * Resolve the signed-in user from the session cookie, validated against the database.
 * Memoised per request with React `cache`.
 */
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 200) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: sha256(token) },
    select: {
      id: true,
      expiresAt: true,
      user: { select: { id: true, name: true, email: true, role: true, isActive: true } },
    },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now() || !session.user.isActive) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  const { isActive: _active, ...user } = session.user;
  return user;
});
