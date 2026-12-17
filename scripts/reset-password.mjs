// Gives someone a new temporary password and signs them out everywhere.
// Usage: npm run reset-password -- name@example.com
import { randomBytes, scryptSync } from "node:crypto";
import { db } from "./open-db.mjs";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run reset-password -- name@example.com");
  process.exit(1);
}
const password = randomBytes(9).toString("base64url");
const salt = randomBytes(16);
// Keep these settings the same as src/server/passwords.ts.
const key = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 });
const { rows } = await db.execute({
  sql: "UPDATE users SET password_hash = ? WHERE email = ? RETURNING id",
  args: [`${salt.toString("hex")}:${key.toString("hex")}`, email],
});
if (!rows.length) {
  console.error(`No account uses ${email}.`);
  process.exit(1);
}
await db.execute({ sql: "DELETE FROM sessions WHERE user_id = ?", args: [rows[0].id] });
console.log(`Temporary password for ${email}: ${password}`);
