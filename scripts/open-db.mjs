import { existsSync } from "node:fs";
import { createClient } from "@libsql/client";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

export const db = createClient({
  url: process.env.DATABASE_URL || "file:./data/travify.db",
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
});
