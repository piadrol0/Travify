import { test, expect } from "@playwright/test";
import { isoDate, login, signup, uniqueEmail } from "./helpers.mjs";

const PASSWORD = "Travel2026safe";

test.describe("traveller accounts", () => {
  test("sign-up validates input", async ({ page }) => {
    await page.goto("/signup");
    await page.getByPlaceholder("Full name").fill("A");
    await page.getByPlaceholder("Email").fill("bad");
    await page.getByPlaceholder("Password (10+ characters)").fill("short");
    await page.getByPlaceholder("Confirm password").fill("different");
    await page.getByRole("button", { name: "Create Account" }).click();
    await expect(page.getByText("Name must be at least 2 characters.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Password must be at least 10 characters.")).toBeVisible();
    await expect(page.getByText("Passwords do not match.")).toBeVisible();
  });

  test("wrong credentials show a generic error", async ({ page }) => {
    await login(page, "nobody@example.com", "WrongPassword1");
    await expect(page.getByText("Incorrect email or password.")).toBeVisible();
  });

  test("full traveller journey: sign up, book, get notified, cancel, sign out", async ({ page }) => {
    const email = uniqueEmail("traveller");
    await signup(page, { name: "Nina Traveller", email, password: PASSWORD });
    await expect(page.getByRole("heading", { level: 1, name: "Hello, Nina" })).toBeVisible();
    await expect(page.getByText("Welcome to Travify")).toBeVisible();

    // Signing up twice with the same email is refused.
    const other = await page.context().browser().newContext();
    const otherPage = await other.newPage();
    await otherPage.goto("/signup");
    await otherPage.getByPlaceholder("Full name").fill("Copy Cat");
    await otherPage.getByPlaceholder("Email").fill(email);
    await otherPage.getByPlaceholder("Password (10+ characters)").fill(PASSWORD);
    await otherPage.getByPlaceholder("Confirm password").fill(PASSWORD);
    await otherPage.getByRole("button", { name: "Create Account" }).click();
    await expect(otherPage.getByText("An account with this email already exists.")).toBeVisible();
    await other.close();

    // Book while signed in: name and email are pre-filled.
    await page.goto("/destinations/oeschinen-lake-alpine-hike");
    await page.getByRole("button", { name: "Book Now" }).click();
    const dialog = page.getByRole("dialog", { name: "Book Oeschinen Lake Alpine Hike" });
    await expect(dialog.getByLabel("Full name")).toHaveValue("Nina Traveller");
    await expect(dialog.getByLabel("Email")).toHaveValue(email);
    await dialog.getByLabel("Travel date").fill(isoDate(60));
    await dialog.getByLabel("Guests").fill("2");
    await dialog.getByRole("button", { name: "Send booking request" }).click();
    const done = page.getByRole("dialog", { name: "Booking request sent" });
    const refText = await done.getByText(/Reference TRV-/).textContent();
    const reference = refText.match(/TRV-[A-Z0-9]{6}/)[0];
    await done.getByRole("link", { name: "View my bookings" }).click();

    await expect(page).toHaveURL(/\/account#bookings$/);
    const bookings = page.locator("#bookings");
    await expect(bookings.getByText(reference)).toBeVisible();
    await expect(bookings.getByText("Pending")).toBeVisible();

    // Notification bell shows the unread booking notification.
    await page.goto("/");
    const bell = page.getByRole("button", { name: /Notifications, \d+ unread/ });
    await expect(bell).toBeVisible();
    await bell.click();
    await expect(page.getByRole("dialog", { name: "Notifications" }).getByText("Booking request received")).toBeVisible();

    // Cancel the pending booking with the confirmation dialog.
    await page.goto("/account");
    await page.getByRole("button", { name: `Cancel booking ${reference}` }).click();
    const confirm = page.getByRole("dialog", { name: "Cancel this booking request?" });
    await confirm.getByRole("button", { name: "Cancel booking" }).click();
    await expect(page.locator("#bookings").getByText("Cancelled")).toBeVisible();
    await expect(page.locator("#notifications").getByText("Booking cancelled")).toBeVisible();

    // Profile update.
    await page.getByLabel("Name").fill("Nina T. Traveller");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByText("Profile updated.")).toBeVisible();

    // Travellers cannot open the admin area or admin APIs.
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/account\?denied=1/);
    await expect(page.getByText("doesn't have access to the admin area")).toBeVisible();
    const exportRes = await page.request.get("/api/admin/bookings/export");
    expect(exportRes.status()).toBe(403);

    // Sign out ends the session.
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL("/");
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
  });

  test("password change keeps the user signed in and requires the current password", async ({ page }) => {
    const email = uniqueEmail("pw");
    await signup(page, { name: "Pat Password", email, password: PASSWORD });
    await page.getByLabel("Current password").fill("wrong-password-1");
    await page.getByLabel("New password", { exact: true }).fill("BrandNewPass2026");
    await page.getByLabel("Confirm new password").fill("BrandNewPass2026");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("Current password is incorrect.")).toBeVisible();

    await page.getByLabel("Current password").fill(PASSWORD);
    await page.getByLabel("New password", { exact: true }).fill("BrandNewPass2026");
    await page.getByLabel("Confirm new password").fill("BrandNewPass2026");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("Password changed.")).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await login(page, email, "BrandNewPass2026");
    await expect(page).toHaveURL(/\/account$/);
  });

  test("login is rate limited per email address", async ({ page }) => {
    const email = uniqueEmail("ratelimit");
    for (let i = 0; i < 8; i++) {
      await login(page, email, `WrongPassword${i}`);
      await expect(page.getByText("Incorrect email or password.")).toBeVisible();
    }
    await login(page, email, "WrongPassword9");
    await expect(page.getByText(/Too many sign-in attempts/)).toBeVisible();
  });

  test("open redirects are blocked after login", async ({ page }) => {
    const email = uniqueEmail("redirect");
    await signup(page, { name: "Red Irect", email, password: PASSWORD });
    await page.getByRole("button", { name: "Sign out" }).click();
    await login(page, email, PASSWORD, "https://evil.example.com/steal");
    await expect(page).toHaveURL(/localhost:\d+\/account$/);
  });
});
