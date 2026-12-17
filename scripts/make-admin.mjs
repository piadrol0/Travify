// Gives an existing account access to /admin.
// Usage: npm run make-admin -- name@example.com
import { db } from "./open-db.mjs";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- name@example.com");
  process.exit(1);
}
const { rowsAffected } = await db.execute({ sql: "UPDATE users SET role = 'admin' WHERE email = ?", args: [email] });
if (!rowsAffected) {
  console.error(`No account uses ${email}. Sign up on the site first, then run this again.`);
  process.exit(1);
}
console.log(`${email} is now an admin.`);
