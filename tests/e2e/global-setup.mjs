import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

export default async function globalSetup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error("TEST_DATABASE_URL is not set. Point it at a dedicated, empty PostgreSQL database for end-to-end tests.");
  }
  if (url === process.env.DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL — the tests create bookings, users and content.");
  }
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set: the seeded admin is used by the admin tests.");
  }
  const env = { ...process.env, DATABASE_URL: url };
  // Non-destructive: apply pending migrations and the idempotent seed. Nothing is deleted.
  execSync("npx prisma migrate deploy", { env, stdio: "inherit" });
  execSync("node prisma/seed.mjs", { env, stdio: "inherit" });
  // Data cached by another server (e.g. a dev database) must not leak into the test run.
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
}
