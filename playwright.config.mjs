import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against a production build (`npm run build` first) served on port 3100
 * with a dedicated database (TEST_DATABASE_URL). The global setup applies migrations and the
 * idempotent seed (nothing is deleted). Never point TEST_DATABASE_URL at real data: the tests
 * create bookings, users and content. Use a fresh, empty database for fully reproducible runs.
 */
const PORT = Number(process.env.E2E_PORT || 3100);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.mjs",
  globalTeardown: "./tests/e2e/global-teardown.mjs",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL || "",
      NODE_ENV: "production",
      // The whole suite runs from a single IP; per-email limits stay at their real values.
      RATE_LIMIT_IP_MULTIPLIER: "50",
    },
  },
});
