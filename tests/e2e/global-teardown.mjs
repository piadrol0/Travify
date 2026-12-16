import { rmSync } from "node:fs";

/** The test server shares .next/cache with any other `next start`; drop entries cached from the test DB. */
export default async function globalTeardown() {
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
}
