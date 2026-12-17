import { test, expect } from "@playwright/test";
import { ADMIN, login, uniqueEmail } from "./helpers.mjs";

test.describe("contact page", () => {
  test("a visitor's message reaches the admin inbox and can be marked handled", async ({ page, browser }) => {
    const name = `Mia Message ${Date.now()}`;
    await page.goto("/contact?topic=booking&reference=trv-7kq2m9");
    await expect(page.getByLabel("What is it about?")).toHaveValue("booking");
    await expect(page.getByLabel("Booking or order reference")).toHaveValue("TRV-7KQ2M9");

    await page.getByLabel("Name", { exact: true }).fill(name);
    await page.getByLabel("Email", { exact: true }).fill(uniqueEmail("contact"));
    await page.getByLabel("Message", { exact: true }).fill("Hi");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Message must be at least 10 characters.")).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue(name);

    await page.getByLabel("Message", { exact: true }).fill("Can we move our trip one week later?");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
    await page.getByRole("button", { name: "Send another message" }).click();
    await expect(page.getByLabel("Message", { exact: true })).toHaveValue("");

    const adminContext = await browser.newContext();
    const admin = await adminContext.newPage();
    await login(admin, ADMIN.email, ADMIN.password, "/admin/messages");
    await expect(admin.getByRole("link", { name: /^Messages \d+ unread$/ })).toBeVisible();
    await admin.goto(`/admin/messages?q=${encodeURIComponent(name)}`);
    await admin.getByRole("link", { name: `Open message from ${name}` }).click();
    await expect(admin.getByRole("heading", { level: 1, name: `Message from ${name}` })).toBeVisible();
    await expect(admin.getByText("Can we move our trip one week later?")).toBeVisible();
    await expect(admin.getByText("TRV-7KQ2M9").first()).toBeVisible();
    await admin.getByRole("button", { name: "Mark as handled" }).click();
    await expect(admin).toHaveURL(/\/admin\/messages\?notice=saved/);
    await admin.goto(`/admin/messages?state=handled&q=${encodeURIComponent(name)}`);
    await expect(admin.getByRole("link", { name, exact: true })).toBeVisible();
    await adminContext.close();
  });

  test("a hidden spam trap field silently drops bot messages", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Name", { exact: true }).fill("Bot");
    await page.getByLabel("Email", { exact: true }).fill("bot@example.com");
    await page.getByLabel("Message", { exact: true }).fill("Buy cheap followers now!!!");
    await page.locator('input[name="website"]').evaluate((input) => (input.value = "https://spam.example"));
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
  });
});

test.describe("travel content", () => {
  test("culture notes link to trips and stays in each country", async ({ page }) => {
    await page.goto("/culture");
    await page.getByRole("link", { name: "Norway", exact: true }).click();
    await expect(page).toHaveURL(/#norway$/);
    const norway = page.getByRole("article", { name: "Norway" });
    await expect(norway.getByText("Tusen takk")).toBeVisible();
    await norway.getByRole("link", { name: "Lofoten Islands Escape" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Lofoten Islands Escape" })).toBeVisible();

    await page.goto("/culture");
    await page.getByRole("article", { name: "Portugal" }).getByRole("link", { name: "Ericeira Surf Lodge" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Ericeira Surf Lodge" })).toBeVisible();
  });

  test("the glossary filters as you type", async ({ page }) => {
    await page.goto("/glossary");
    await expect(page.getByRole("main").getByRole("status")).toHaveText(/\d+ terms/);
    await page.getByLabel("Search the glossary").fill("rorbu");
    await expect(page.getByRole("main").getByRole("status")).toHaveText("1 term");
    await expect(page.getByText("A Norwegian fishing cabin built on stilts")).toBeVisible();
    await page.getByLabel("Search the glossary").fill("zzz");
    await expect(page.getByText("No terms match. Try a shorter word.")).toBeVisible();
  });

  test("tutorials are numbered steps that lead somewhere useful", async ({ page }) => {
    await page.goto("/tutorials");
    await page.getByRole("link", { name: "Take better photos at the beach" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Take better photos at the beach" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Steps" }).getByRole("listitem")).toHaveCount(5);
    await page.getByRole("link", { name: "Find a beach trip" }).click();
    await expect(page).toHaveURL(/\/destinations\?landscape=beach$/);
  });

  test("checklist ticks are remembered in this browser and can be cleared", async ({ page }) => {
    await page.goto("/free-content");
    await page.getByRole("link", { name: "Before-you-go checklist" }).click();
    await expect(page.getByRole("main").getByRole("status")).toHaveText("0 of 16 done");
    await page.getByLabel("Buy travel insurance").check();
    await page.getByLabel("Download offline maps").check();
    await expect(page.getByRole("main").getByRole("status")).toHaveText("2 of 16 done");
    await page.reload();
    await expect(page.getByLabel("Buy travel insurance")).toBeChecked();
    await expect(page.getByRole("main").getByRole("status")).toHaveText("2 of 16 done");
    await page.getByRole("button", { name: "Clear ticks" }).click();
    await expect(page.getByLabel("Buy travel insurance")).not.toBeChecked();
    await expect(page.getByRole("button", { name: "Clear ticks" })).toBeDisabled();
  });

  test("the budget spreadsheet downloads", async ({ request }) => {
    const res = await request.get("/downloads/trip-budget.csv");
    expect(res.ok()).toBeTruthy();
    expect(await res.text()).toContain("=SUM(C5:C13)");
  });
});
