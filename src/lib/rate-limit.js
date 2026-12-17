import "server-only";
import { prisma } from "./db.js";

/** Share of rate-limit calls that also prune expired rows (see pruneExpired). */
const PRUNE_CHANCE = 0.05;

/**
 * Fixed-window rate limiter backed by PostgreSQL, so it works across multiple
 * server instances. Atomic thanks to INSERT ... ON CONFLICT.
 * @returns {Promise<{ ok: boolean, remaining: number, retryAfter: number }>}
 */
export async function rateLimit(key, limit, windowSeconds) {
  const rows = await prisma.$queryRaw`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, NOW() + make_interval(secs => ${windowSeconds}::int))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= NOW() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= NOW() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"`;
  const { count, resetAt } = rows[0];
  // Expired buckets hold IP addresses, so clear them out now and then (never blocks the request).
  if (Math.random() < PRUNE_CHANCE) pruneExpired().catch(() => {});
  const retryAfter = Math.max(0, Math.ceil((new Date(resetAt).getTime() - Date.now()) / 1000));
  return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfter };
}

/**
 * Per-IP limits can be scaled with RATE_LIMIT_IP_MULTIPLIER (default 1), e.g. when many users
 * share one IP behind a corporate NAT, or for the end-to-end test suite which runs from one IP.
 */
export function ipLimit(limit) {
  const m = Number(process.env.RATE_LIMIT_IP_MULTIPLIER || 1);
  return Math.max(1, Math.round(limit * (Number.isFinite(m) && m > 0 ? m : 1)));
}

export async function resetRateLimit(key) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}

/** Occasionally purge expired buckets so the table stays small. */
export async function pruneRateLimits() {
  await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
}

/** Delete expired rate-limit buckets and expired sign-in sessions; both store IP addresses. */
export async function pruneExpired() {
  const now = new Date();
  await prisma.$transaction([
    prisma.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }),
    prisma.session.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);
}
