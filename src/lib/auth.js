import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "./session.js";

export const STAFF_ROLES = ["EDITOR", "ADMIN"];

export function isStaff(user) {
  return Boolean(user && STAFF_ROLES.includes(user.role));
}

export function isAdmin(user) {
  return Boolean(user && user.role === "ADMIN");
}

export class AuthorizationError extends Error {
  constructor(message = "You are not allowed to perform this action.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

function loginUrl(next) {
  return `/login?next=${encodeURIComponent(next || "/")}`;
}

/** Page guard: signed-in user, otherwise redirect to the login page. */
export async function requireUser(next = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(loginUrl(next));
  return user;
}

/** Page guard: EDITOR or ADMIN. */
export async function requireStaff(next = "/admin") {
  const user = await requireUser(next);
  if (!isStaff(user)) redirect("/account?denied=1");
  return user;
}

/** Page guard: ADMIN only. Editors are sent back to the dashboard. */
export async function requireAdmin(next = "/admin") {
  const user = await requireStaff(next);
  if (!isAdmin(user)) redirect("/admin?denied=1");
  return user;
}

/** Action guard (throws instead of redirecting). */
export async function assertStaff() {
  const user = await getCurrentUser();
  if (!isStaff(user)) throw new AuthorizationError();
  return user;
}

export async function assertAdmin() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) throw new AuthorizationError();
  return user;
}
