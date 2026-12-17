import { expect } from "@playwright/test";

export const ADMIN = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };

export function uniqueEmail(prefix = "user") {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;
}

export function isoDate(daysFromNow) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export async function login(page, email, password, next) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

export async function fillSignup(page, { name, email, password, confirm = password }) {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(confirm);
  await page.getByRole("button", { name: "Create account" }).click();
}

export async function signup(page, details) {
  await fillSignup(page, details);
  await expect(page).toHaveURL(/\/account$/);
}

/** Reference number shown on the booking confirmation ticket. */
export async function readReference(page) {
  const ref = page.getByRole("dialog", { name: "Booking request sent" }).getByText(/^TRV-[A-Z0-9]{6}$/);
  await expect(ref).toBeVisible();
  return (await ref.textContent()).trim();
}

/** Collects console errors and uncaught exceptions for a page. */
export function trackErrors(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  return errors;
}
