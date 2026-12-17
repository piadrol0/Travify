"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { endOtherSessions, endSession, requireUser, safePath, startSession } from "../auth";
import { query, run, runAll } from "../db";
import { failed, fields, isBot, parse, tooMany } from "../forms";
import { notify } from "../notifications";
import { hashPassword, pretendToVerify, verifyPassword } from "../passwords";
import { isRateLimited } from "../rate-limit";
import { refreshPersonalPages } from "../refresh";
import { forgetReferences } from "../references";

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: "success", message: "Thanks." };
  const { data, state } = parse(
    z.object({ name: fields.name, email: fields.email, password: fields.password }),
    formData,
  );
  if (state) return state;
  if (await isRateLimited("signup", 10, 60)) return tooMany(formData);

  const id = randomUUID();
  const created = await run(
    "INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?) ON CONFLICT (email) DO NOTHING",
    [id, data.name, data.email, await hashPassword(data.password)],
  );
  if (!created) {
    return failed("That email already has an account. Sign in instead.", formData, {
      email: "This email is already registered.",
    });
  }
  await startSession(id);
  await notify(
    id,
    "Welcome to Travify",
    "News about your bookings and orders will appear here. Not sure where to start? See when each place is at its best.",
    "/destinations",
  );
  refreshPersonalPages();
  redirect(safePath(formData.get("next")));
}

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const { data, state } = parse(
    z.object({ email: fields.email, password: z.string().min(1, "Enter your password.").max(200) }),
    formData,
  );
  if (state) return state;
  if ((await isRateLimited("login", 40, 15)) || (await isRateLimited("login", 8, 15, data.email))) {
    return tooMany(formData);
  }

  const [user] = await query<{ id: string; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE email = ?",
    [data.email],
  );
  const valid = user
    ? await verifyPassword(data.password, user.password_hash)
    : (await pretendToVerify(data.password), false);
  if (!valid) return failed("That email and password don't match. Check both and try again.", formData);

  await startSession(user.id);
  refreshPersonalPages();
  redirect(safePath(formData.get("next")));
}

export async function signOut() {
  await endSession();
  await forgetReferences();
  refreshPersonalPages();
  redirect("/");
}

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/account");
  const { data, state } = parse(z.object({ name: fields.name }), formData);
  if (state) return state;
  await run("UPDATE users SET name = ? WHERE id = ?", [data.name, user.id]);
  refreshPersonalPages();
  return { status: "success", message: "Name saved.", values: { name: data.name } };
}

async function passwordMatches(userId: string, password: string) {
  const [row] = await query<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", [userId]);
  return Boolean(row) && verifyPassword(password, row.password_hash);
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/account");
  const { data, state } = parse(
    z.object({
      currentPassword: z.string().min(1, "Enter your current password.").max(200),
      newPassword: fields.password,
    }),
    formData,
  );
  if (state) return state;
  if (await isRateLimited("password", 8, 15, user.id)) return tooMany(formData);
  if (!(await passwordMatches(user.id, data.currentPassword))) {
    return failed("Password not changed.", formData, { currentPassword: "That isn't your current password." });
  }
  await run("UPDATE users SET password_hash = ? WHERE id = ?", [await hashPassword(data.newPassword), user.id]);
  await endOtherSessions(user.id);
  return { status: "success", message: "Password changed. Other devices have been signed out." };
}

export async function deleteAccount(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/account");
  const { data, state } = parse(
    z.object({ confirmPassword: z.string().min(1, "Enter your password to confirm.").max(200) }),
    formData,
  );
  if (state) return state;
  if (await isRateLimited("password", 8, 15, user.id)) return tooMany(formData);
  if (!(await passwordMatches(user.id, data.confirmPassword))) {
    return failed("Account not deleted.", formData, { confirmPassword: "That isn't your password." });
  }
  await endSession();
  await forgetReferences();
  await runAll([
    { sql: "UPDATE bookings SET user_id = NULL WHERE user_id = ?", args: [user.id] },
    { sql: "UPDATE orders SET user_id = NULL WHERE user_id = ?", args: [user.id] },
    { sql: "DELETE FROM notifications WHERE user_id = ?", args: [user.id] },
    { sql: "DELETE FROM sessions WHERE user_id = ?", args: [user.id] },
    { sql: "DELETE FROM users WHERE id = ?", args: [user.id] },
  ]);
  refreshPersonalPages();
  redirect("/");
}

export async function markNotificationsRead() {
  const user = await requireUser("/notifications");
  await run("UPDATE notifications SET read = 1 WHERE user_id = ?", [user.id]);
  refreshPersonalPages();
}
