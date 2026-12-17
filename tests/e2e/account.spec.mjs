import { test, expect } from "@playwright/test";
import { ADMIN, fillSignup, isoDate, login, readReference, signup, uniqueEmail } from "./helpers.mjs";

const PASSWORD = "Travel2026safe";

test.describe("traveller accounts", () => {
  test("sign-up validates input", async ({ page }) => {
    await fillSignup(page, { name: "A", email: "bad", password: "short", confirm: "different" });
    await expect(page.getByText("Name must be at least 2 characters.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Password must be at least 10 characters.")).toBeVisible();
    await expect(page.getByText("Passwords do not match.")).toBeVisible();
    // Invalid fields are announced to assistive technology.
    await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
  });

  test("password fields can be revealed", async ({ page }) => {
    await page.goto("/login");
    const field = page.getByLabel("Password", { exact: true });
    await field.fill("secret-value-1");
    await expect(field).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(field).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(field).toHaveAttribute("type", "password");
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
    await fillSignup(otherPage, { name: "Copy Cat", email, password: PASSWORD });
    await expect(otherPage.getByText("An account with this email already exists.")).toBeVisible();
    await other.close();

    // Book while signed in: name and email are pre-filled.
    await page.goto("/destinations/oeschinen-lake-alpine-hike");
    await page.getByRole("button", { name: "Request booking" }).click();
    const dialog = page.getByRole("dialog", { name: "Book Oeschinen Lake Alpine Hike" });
    await expect(dialog.getByLabel("Full name")).toHaveValue("Nina Traveller");
    await expect(dialog.getByLabel("Email")).toHaveValue(email);
    await dialog.getByLabel("Travel date").fill(isoDate(60));
    await dialog.getByLabel("Guests").fill("2");
    await dialog.getByRole("button", { name: "Send booking request" }).click();
    const reference = await readReference(page);
    await page.getByRole("dialog", { name: "Booking request sent" }).getByRole("link", { name: "View my bookings" }).click();

    await expect(page).toHaveURL(/\/account#bookings$/);
    const bookings = page.locator("#bookings");
    await expect(bookings.getByText(reference)).toBeVisible();
    await expect(bookings.getByText("Pending")).toBeVisible();
    await expect(page.getByText("You have 1 upcoming trip with Travify.")).toBeVisible();

    // The avatar menu links to the account sections.
    await page.goto("/");
    await page.getByRole("button", { name: "Account menu for Nina Traveller" }).click();
    await expect(page.getByRole("menuitem", { name: "My bookings" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Admin dashboard" })).toHaveCount(0);
    await page.keyboard.press("Escape");

    // Notification bell shows the unread booking notification.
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
    await page.getByLabel("Name", { exact: true }).fill("Nina T. Traveller");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByText("Profile updated.")).toBeVisible();

    // Travellers cannot open the admin area or admin APIs.
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/account\?denied=1/);
    await expect(page.getByText("doesn't have access to the admin area")).toBeVisible();
    const exportRes = await page.request.get("/api/admin/bookings/export");
    expect(exportRes.status()).toBe(403);

    // Sign out ends the session.
    await page.locator("main").getByRole("button", { name: "Sign out" }).click();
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

    await page.locator("main").getByRole("button", { name: "Sign out" }).click();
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
    await page.locator("main").getByRole("button", { name: "Sign out" }).click();
    await login(page, email, PASSWORD, "https://evil.example.com/steal");
    await expect(page).toHaveURL(/localhost:\d+\/account$/);
  });
});

test.describe("password recovery", () => {
  test("request, admin-issued one-time link, new password, sign in", async ({ page, browser }) => {
    const email = uniqueEmail("forgot");
    const name = `Fern Gotten ${Date.now()}`;
    await signup(page, { name, email, password: PASSWORD });
    await page.locator("main").getByRole("button", { name: "Sign out" }).click();

    // 1. The traveller asks for a reset from the sign-in page.
    await page.goto("/login");
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await page.getByRole("button", { name: "Request a reset link" }).click();
    await expect(page.getByText("Email is required.")).toBeVisible();
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Request a reset link" }).click();
    await expect(page.getByText(/If an account exists for that email/)).toBeVisible();

    // Unknown emails get exactly the same answer (no account enumeration).
    const probe = await browser.newContext();
    const probePage = await probe.newPage();
    await probePage.goto("/forgot-password");
    await probePage.getByLabel("Email").fill(uniqueEmail("nobody"));
    await probePage.getByRole("button", { name: "Request a reset link" }).click();
    await expect(probePage.getByText(/If an account exists for that email/)).toBeVisible();
    await probe.close();

    // 2. An admin sees the request and issues a one-time link.
    const adminCtx = await browser.newContext();
    const admin = await adminCtx.newPage();
    await login(admin, ADMIN.email, ADMIN.password, "/admin/users?reset=open");
    await expect(admin).toHaveURL(/\/admin\/users\?reset=open/);
    await admin.getByRole("link", { name, exact: true }).click();
    await expect(admin.getByText("Password reset requested")).toBeVisible();
    await admin.getByRole("button", { name: "Create reset link" }).click();
    const link = (await admin.locator("code").filter({ hasText: "/reset-password/" }).textContent()).trim();
    expect(link).toMatch(/\/reset-password\/[A-Za-z0-9_-]{30,}$/);
    await expect(admin.getByRole("link", { name: "Email link" })).toHaveAttribute("href", new RegExp(`^mailto:${email.replace(/[.+]/g, "\\$&")}`));
    await adminCtx.close();

    // 3. The traveller opens the link and chooses a new password.
    const path = new URL(link).pathname;
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: "Choose a new password" })).toBeVisible();
    await page.getByLabel("New password", { exact: true }).fill("short");
    await page.getByLabel("Confirm new password").fill("short");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page.getByText("Password must be at least 10 characters.")).toBeVisible();
    await page.getByLabel("New password", { exact: true }).fill("Recovered2026pass");
    await page.getByLabel("Confirm new password").fill("Recovered2026pass");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page).toHaveURL(/\/login\?reset=1$/);
    await expect(page.getByText("Your password has been updated.")).toBeVisible();

    // 4. The old password no longer works, the new one does, and the link is spent.
    await login(page, email, PASSWORD);
    await expect(page.getByText("Incorrect email or password.")).toBeVisible();
    await login(page, email, "Recovered2026pass");
    await expect(page).toHaveURL(/\/account$/);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: "This link has expired" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Request a new link" })).toBeVisible();
  });

  test("made-up reset links are rejected", async ({ page }) => {
    const response = await page.goto("/reset-password/not-a-real-token-but-long-enough-to-look-real");
    expect(response.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "This link has expired" })).toBeVisible();
  });
});
