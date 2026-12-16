"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";
import { getDummyHash, hashPassword, verifyPassword } from "@/lib/password";
import { loginSchema, parseForm, signupSchema } from "@/lib/validation";
import { ipLimit, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { safeNextPath } from "@/lib/safe-redirect";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";

const GENERIC_LOGIN_ERROR = "Incorrect email or password.";

function destinationFor(user, next) {
  const fallback = user.role === "ADMIN" || user.role === "EDITOR" ? "/admin" : "/account";
  const target = safeNextPath(next, fallback);
  // Non-staff users must never be bounced into the admin area.
  if (target.startsWith("/admin") && fallback !== "/admin") return "/account";
  return target;
}

export async function loginAction(_prevState, formData) {
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.success) {
    return { error: "Please check the highlighted fields.", fieldErrors: parsed.fieldErrors, values: { email: parsed.values.email } };
  }
  const { email, password, next } = parsed.data;

  const ip = await getClientIp();
  const [byIp, byEmail] = await Promise.all([
    rateLimit(`login:ip:${ip}`, ipLimit(30), 15 * 60),
    rateLimit(`login:email:${email}`, 8, 15 * 60),
  ]);
  if (!byIp.ok || !byEmail.ok) {
    const minutes = Math.ceil(Math.max(byIp.retryAfter, byEmail.retryAfter) / 60);
    return { error: `Too many sign-in attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`, values: { email } };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, role: true, isActive: true, passwordHash: true },
  });
  // Always run a hash comparison so response time does not reveal whether the account exists.
  const valid = await verifyPassword(password, user?.passwordHash || (await getDummyHash()));
  if (!user || !valid) {
    return { error: GENERIC_LOGIN_ERROR, values: { email } };
  }
  if (!user.isActive) {
    return { error: "This account has been deactivated. Please contact support.", values: { email } };
  }

  await resetRateLimit(`login:email:${email}`);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  if (user.role !== "USER") {
    await logActivity({ actorId: user.id, action: "auth.login", entity: "User", entityId: user.id, summary: `${user.name} signed in` });
  }
  redirect(destinationFor(user, next));
}

export async function signupAction(_prevState, formData) {
  const parsed = parseForm(signupSchema, formData);
  const values = { name: parsed.values.name, email: parsed.values.email };
  if (!parsed.success) {
    return { error: "Please check the highlighted fields.", fieldErrors: parsed.fieldErrors, values };
  }
  const { name, email, password, next } = parsed.data;

  const ip = await getClientIp();
  const limit = await rateLimit(`signup:ip:${ip}`, ipLimit(10), 60 * 60);
  if (!limit.ok) {
    return { error: "Too many accounts created from this network. Please try again later.", values };
  }

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return { error: "An account with this email already exists.", fieldErrors: { email: "Already registered — try signing in." }, values };
  }

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(password), role: "USER", lastLoginAt: new Date() },
    select: { id: true, name: true, role: true },
  });

  // Note: guest bookings are deliberately NOT linked by email here. Email ownership is not
  // verified, so doing so would expose other people's booking details.

  await notifyUser(user.id, {
    title: "Welcome to Travify",
    body: "Your account is ready. Bookings you make while signed in will appear in My account.",
    link: "/account",
  });
  await logActivity({ actorId: user.id, action: "user.signup", entity: "User", entityId: user.id, summary: `${name} created an account` });
  await createSession(user.id);
  redirect(destinationFor(user, next));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
