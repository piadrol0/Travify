import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query, run, runAll } from "./db";

const COOKIE = "travify_session";
const DAYS = 30;

export type User = { id: string; name: string; email: string; role: "member" | "admin" };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: DAYS * 86_400,
} as const;

/** The signed-in person, or null. Reads the request, so call it inside Suspense. */
export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await query<User>(
    `SELECT u.id, u.name, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > unixepoch()`,
    [hashToken(token)],
  );
  return user ?? null;
});

export async function requireUser(returnTo: string): Promise<User> {
  return (await getUser()) ?? redirect(`/login?next=${encodeURIComponent(returnTo)}`);
}

/** Use in every admin page and action. Never trust a hidden button. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser("/admin");
  if (user.role !== "admin") redirect("/account");
  return user;
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await runAll([
    { sql: "DELETE FROM sessions WHERE expires_at <= unixepoch()", args: [] },
    {
      sql: `INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, unixepoch() + ${DAYS * 86_400})`,
      args: [hashToken(token), userId],
    },
  ]);
  (await cookies()).set(COOKIE, token, cookieOptions);
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE id = ?", [hashToken(token)]);
  jar.delete(COOKIE);
}

/** Signs out every other device, for example after a password change. */
export async function endOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await run("DELETE FROM sessions WHERE user_id = ? AND id <> ?", [userId, hashToken(token)]);
}

/** Only allows paths on this site, so a login link can't send people elsewhere. */
export function safePath(path: unknown, fallback = "/account") {
  return typeof path === "string" && /^\/(?![/\\])[^\\\s]*$/.test(path) ? path : fallback;
}
