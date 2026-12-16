import "server-only";
import { prisma } from "./db.js";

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
  const retryAfter = Math.max(0, Math.ceil((new Date(resetAt).getTime() - Date.now()) / 1000));
  return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfter };
}

export async function resetRateLimit(key) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}

/** Occasionally purge expired buckets so the table stays small. */
export async function pruneRateLimits() {
  await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
}
