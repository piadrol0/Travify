"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { forgotPasswordSchema, parseForm, resetPasswordSchema } from "@/lib/validation";
import { ipLimit, rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { hashPassword } from "@/lib/password";
import { revokeUserSessions } from "@/lib/session";
import { findValidResetToken } from "@/lib/password-reset";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";

const SENT =
  "If an account exists for that email, our team will send you a secure link to choose a new password within one business day.";

/** Step 1 — a traveller asks for help. The answer never reveals whether the email is registered. */
export async function requestPasswordResetAction(_prev, formData) {
  const parsed = parseForm(forgotPasswordSchema, formData);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.fieldErrors, values: parsed.values };
  const { email } = parsed.data;

  const ip = await getClientIp();
  const [byIp, byEmail] = await Promise.all([rateLimit(`reset:ip:${ip}`, ipLimit(6), 60 * 60), rateLimit(`reset:email:${email}`, 3, 60 * 60)]);
  if (!byIp.ok) return { ok: false, error: "Too many requests from this network. Please try again later.", values: { email } };
  if (!byEmail.ok) return { ok: true, message: SENT };

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, isActive: true } });
  if (user?.isActive) {
    const open = await prisma.passwordResetRequest.findFirst({ where: { userId: user.id, resolvedAt: null }, select: { id: true } });
    if (!open) {
      await prisma.passwordResetRequest.create({ data: { userId: user.id } });
      await logActivity({ action: "user.password_reset_requested", entity: "User", entityId: user.id, summary: `Password reset requested for ${email}` });
      const admins = await prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
      await Promise.all(
        admins.map((a) =>
          notifyUser(a.id, {
            title: "Password reset requested",
            body: `${user.name} (${email}) needs a reset link.`,
            link: `/admin/users/${user.id}`,
          })
        )
      );
    }
  }
  return { ok: true, message: SENT };
}

/** Step 3 — the traveller opens the link from our team and chooses a new password. */
export async function resetPasswordAction(token, _prev, formData) {
  const parsed = parseForm(resetPasswordSchema, formData);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.fieldErrors };

  const ip = await getClientIp();
  const limit = await rateLimit(`reset-use:ip:${ip}`, ipLimit(10), 15 * 60);
  if (!limit.ok) return { ok: false, error: "Too many attempts. Please try again in a few minutes." };

  const row = await findValidResetToken(token);
  if (!row) return { ok: false, error: "This reset link has expired or was already used. Ask our team for a new one." };

  await prisma.$transaction([
    prisma.user.update({ where: { id: row.user.id }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
    prisma.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetRequest.updateMany({ where: { userId: row.user.id, resolvedAt: null }, data: { resolvedAt: new Date() } }),
  ]);
  await revokeUserSessions(row.user.id);
  await logActivity({ actorId: row.user.id, action: "user.password_reset", entity: "User", entityId: row.user.id, summary: `${row.user.email} set a new password with a reset link` });
  redirect("/login?reset=1");
}
