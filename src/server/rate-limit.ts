import "server-only";
import { headers } from "next/headers";
import { query, run } from "./db";

async function clientAddress() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** Returns true once someone has done `action` more than `limit` times in `minutes`. */
export async function isRateLimited(action: string, limit: number, minutes: number, extra = "") {
  const key = [action, await clientAddress(), extra].join(":");
  const window = Math.floor(Date.now() / (minutes * 60_000));
  await run("DELETE FROM rate_limits WHERE expires_at < unixepoch()");
  const [row] = await query<{ count: number }>(
    `INSERT INTO rate_limits (key, window, count, expires_at) VALUES (?, ?, 1, unixepoch() + ?)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN window = excluded.window THEN count + 1 ELSE 1 END,
       window = excluded.window,
       expires_at = excluded.expires_at
     RETURNING count`,
    [key, window, minutes * 60],
  );
  return row.count > limit;
}
