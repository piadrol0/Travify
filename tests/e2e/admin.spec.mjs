import path from "node:path";
import { test, expect } from "@playwright/test";
import { ADMIN, isoDate, login, readReference, signup, uniqueEmail } from "./helpers.mjs";

const IMAGE = path.resolve("public/images/destinations/lofoten.jpg");

async function loginAsAdmin(page, next = "/admin") {
  await login(page, ADMIN.email, ADMIN.password, next);
  await expect(page).toHaveURL(new RegExp(`${next.replace(/\//g, "\\/")}$`));
}

test.describe("admin access control", () => {
  test("anonymous visitors are sent to the login page and back after signing in", async ({ page }) => {
    await page.goto("/admin/destinations");
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin%2Fdestinations/);
    await page.getByLabel("Email").fill(ADMIN.email);
    await page.getByLabel("Password", { exact: true }).fill(ADMIN.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/destinations$/);
    await expect(page.getByRole("heading", { level: 1, name: "Destinations" })).toBeVisible();
  });

  test("admin APIs reject anonymous requests", async ({ request }) => {
    expect((await request.get("/api/admin/bookings/export")).status()).toBe(401);
    expect((await request.get("/api/admin/subscribers/export")).status()).toBe(401);
  });

  test("editors manage content but cannot manage users; deactivation signs them out", async ({ page, browser }) => {
    const editorEmail = uniqueEmail("editor");
    const editorName = `Eddie Editor ${Date.now()}`;
    const editorPassword = "EditorPass2026";
    await loginAsAdmin(page, "/admin/users/new");
    await page.getByLabel("Name").fill(editorName);
    await page.getByLabel("Email").fill(editorEmail);
    await page.getByLabel("Role").selectOption("EDITOR");
    await page.getByLabel("Temporary password").fill(editorPassword);
    await page.getByRole("button", { name: "Create user" }).click();
    await expect(page).toHaveURL(/\/admin\/users\?notice=created/);
    await expect(page.getByText(editorEmail)).toBeVisible();

    const editorContext = await browser.newContext();
    const editor = await editorContext.newPage();
    await login(editor, editorEmail, editorPassword);
    await expect(editor).toHaveURL(/\/admin$/);
    await expect(editor.getByRole("link", { name: "Users" })).toHaveCount(0);
    await editor.goto("/admin/users");
    await expect(editor).toHaveURL(/\/admin\?denied=1/);
    await editor.goto("/admin/settings");
    await expect(editor).toHaveURL(/\/admin\?denied=1/);
    await editor.goto("/admin/destinations");
    await expect(editor.getByRole("heading", { level: 1, name: "Destinations" })).toBeVisible();

    // Admin deactivates the editor → their session is revoked immediately.
    await page.getByRole("link", { name: editorName, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: editorName })).toBeVisible();
    await page.getByRole("checkbox", { name: /Account active/ }).uncheck();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\/admin\/users\?notice=updated/);
    await editor.goto("/admin/destinations");
    await expect(editor).toHaveURL(/\/login/);
    await login(editor, editorEmail, editorPassword);
    await expect(editor.getByText(/deactivated/)).toBeVisible();
    await editorContext.close();
  });

  test("admins cannot demote or delete themselves", async ({ page }) => {
    await loginAsAdmin(page, "/admin/users");
    await page.getByLabel("Search").fill(ADMIN.email);
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByRole("link", { name: /\(you\)/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Users");
    await page.getByLabel("Role").selectOption("USER");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/can't change your own role/)).toBeVisible();
  });
});

test.describe("admin content management", () => {
  test("dashboard shows live metrics", async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page.getByText("Waiting for confirmation")).toBeVisible();
    await expect(page.getByText(/^Connected \(\d+ ms\)$/)).toBeVisible();
    await expect(page.getByRole("img", { name: /Bookings per day over the last 30 days/ })).toBeVisible();
  });

  test("destination CRUD with image upload is reflected on the public site", async ({ page }) => {
    const title = `Test Fjord Escape ${Date.now()}`;
    await loginAsAdmin(page, "/admin/destinations/new");

    // Validation errors are shown inline and nothing is created.
    await page.getByRole("button", { name: "Create destination" }).click();
    await expect(page.getByText("Title is required.")).toBeVisible();

    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Location").fill("Flåm");
    await page.getByLabel("Country").fill("Norway");
    await page.getByLabel("Landscape type").selectOption("FJORD");
    await page.getByLabel("Price from (USD per person)").fill("777");
    await page.getByLabel("Duration (days)").fill("3");
    await page.getByLabel("Card summary").fill("A short test escape through a quiet Norwegian fjord.");
    await page.getByLabel("What's included").fill("Fjord kayak session\n\nLocal guide for the whole trip");
    await page.getByLabel("Full description").fill("First paragraph of the description.\n\nSecond paragraph of the description.");
    await page.locator('input[type="file"][name="imageFile"]').setInputFiles(IMAGE);
    await page.getByRole("checkbox", { name: /Featured/ }).check();
    await page.getByRole("button", { name: "Create destination" }).click();
    await expect(page).toHaveURL(/\/admin\/destinations\?notice=created/);
    await expect(page.getByText("Created successfully.")).toBeVisible();

    // Public listing + detail (uploaded image served from the media store).
    await page.goto(`/destinations?q=${encodeURIComponent("Test Fjord Escape")}`);
    await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    const aside = page.getByRole("complementary", { name: `Book ${title}` });
    await expect(aside.getByText("$777", { exact: true })).toBeVisible();
    const included = page.getByRole("region", { name: "What's included" });
    await expect(included.getByRole("listitem")).toHaveText(["Fjord kayak session", "Local guide for the whole trip"]);
    const imgSrc = await page.locator("section img").first().getAttribute("src");
    expect(decodeURIComponent(imgSrc)).toContain("/api/media/");
    const slugUrl = page.url();

    // Edit: change the price.
    await page.goto("/admin/destinations?q=Test+Fjord+Escape");
    await page.getByRole("link", { name: `Edit ${title}` }).click();
    await page.getByLabel("Price from (USD per person)").fill("888");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/notice=updated/);
    await page.goto(slugUrl);
    await expect(aside.getByText("$888", { exact: true })).toBeVisible();

    // Delete with confirmation.
    await page.goto("/admin/destinations?q=Test+Fjord+Escape");
    await page.getByRole("button", { name: `Delete “${title}”` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("link", { name: title, exact: true })).toHaveCount(0);
    const gone = await page.goto(slugUrl);
    expect(gone.status()).toBe(404);
  });

  test("blog post and testimonial creation appear on the website", async ({ page }) => {
    const title = `Admin Test Story ${Date.now()}`;
    await loginAsAdmin(page, "/admin/posts/new");
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Category").selectOption("CULTURE");
    await page.getByLabel("Excerpt").fill("An excerpt written by the automated test suite.");
    await page.getByLabel("Content").fill("Paragraph one of the story.\n\nParagraph two of the story.");
    await page.locator('input[type="file"][name="imageFile"]').setInputFiles(IMAGE);
    await page.getByRole("button", { name: "Create story" }).click();
    await expect(page).toHaveURL(/\/admin\/posts\?notice=created/);
    await page.goto("/blog?category=culture");
    await page.getByRole("link", { name: title }).click();
    await expect(page.getByText("Paragraph two of the story.")).toBeVisible();

    await page.goto("/admin/testimonials/new");
    await page.getByLabel("Quote").fill("The automated tests loved this trip more than anything.");
    await page.getByLabel("Author").fill("Test Robot");
    await page.getByLabel("Rating (1–5)").fill("4.5");
    await page.getByLabel("Sort order").fill("-5");
    await page.getByRole("button", { name: "Create testimonial" }).click();
    await expect(page).toHaveURL(/\/admin\/testimonials\?notice=created/);
    await page.goto("/");
    await expect(page.getByText("The automated tests loved this trip more than anything").first()).toBeVisible();
  });

  test("stay creation publishes a stay page with amenities", async ({ page }) => {
    const name = `Test Harbour Loft ${Date.now()}`;
    await loginAsAdmin(page, "/admin/stays/new");
    await page.getByLabel("Name", { exact: true }).fill(name);
    await page.getByLabel("Catalogue code").fill("099");
    await page.getByLabel("Location", { exact: true }).fill("Bergen, Norway");
    await page.getByLabel("Price per night (USD)").fill("210");
    await page.getByLabel("Maximum guests").fill("3");
    await page.getByLabel("Summary").fill("A bright loft above the old harbour, two minutes from the fish market.");
    await page.getByLabel("Amenities").fill("Harbour view\nFast Wi-Fi\nBike storage");
    await page.getByLabel("Full description").fill("Wooden beams and big windows.\n\nThe harbour is right outside.");
    await page.locator('input[type="file"][name="imageFile"]').setInputFiles(IMAGE);
    await page.getByRole("button", { name: "Create stay" }).click();
    await expect(page).toHaveURL(/\/admin\/stays\?notice=created/);

    await page.goto("/stays");
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(/\/stays\/test-harbour-loft-\d+$/);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(page.getByRole("region", { name: "Amenities" }).getByRole("listitem")).toHaveText(["Harbour view", "Fast Wi-Fi", "Bike storage"]);
    await expect(page.getByText("Up to 3 guests")).toBeVisible();
    await expect(page.getByRole("complementary", { name: `Book ${name}` }).getByText("$210", { exact: true })).toBeVisible();

    // Clean up so later tests see the seeded set of stays.
    await page.goto("/admin/stays");
    await page.getByRole("button", { name: `Delete “${name}”` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  });

  test("stays can be hidden from the home page", async ({ page }) => {
    await loginAsAdmin(page, "/admin/stays");
    await page.getByRole("link", { name: "Edit Ericeira Surf Lodge" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Ericeira Surf Lodge" })).toBeVisible();
    await page.getByRole("checkbox", { name: /Published/ }).uncheck();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/notice=updated/);
    await page.goto("/");
    await expect(page.getByRole("group", { name: "Stay picks" }).getByRole("button")).toHaveCount(2);

    await page.goto("/admin/stays");
    await page.getByRole("link", { name: "Edit Ericeira Surf Lodge" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Ericeira Surf Lodge" })).toBeVisible();
    await page.getByRole("checkbox", { name: /Published/ }).check();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/notice=updated/);
    await page.goto("/");
    await expect(page.getByRole("group", { name: "Stay picks" }).getByRole("button")).toHaveCount(3);
  });

  test("booking workflow: search, confirm and notify the traveller", async ({ page, browser }) => {
    // A signed-in traveller books a trip.
    const travellerContext = await browser.newContext();
    const traveller = await travellerContext.newPage();
    const email = uniqueEmail("booker");
    await signup(traveller, { name: "Bea Booker", email, password: "BookerPass2026" });
    await traveller.goto("/destinations/lofoten-islands-escape");
    await traveller.getByRole("button", { name: "Request booking" }).click();
    const dialog = traveller.getByRole("dialog", { name: "Book Lofoten Islands Escape" });
    await dialog.getByLabel("Travel date").fill(isoDate(90));
    await dialog.getByRole("button", { name: "Send booking request" }).click();
    const reference = await readReference(traveller);

    // Admin finds it, confirms it and adds a note.
    await loginAsAdmin(page, "/admin/bookings");
    await page.getByLabel("Search").fill(reference);
    await page.getByLabel("Status").selectOption("pending");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText("1 booking")).toBeVisible();
    await page.getByRole("link", { name: reference, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: `Booking ${reference}` })).toBeVisible();
    await page.getByLabel("Status").selectOption("CONFIRMED");
    await page.getByLabel("Internal note").fill("Called the guest, all good.");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();
    await expect(page.getByText(`${reference}: Pending → Confirmed`)).toBeVisible();

    // CSV export contains the booking.
    const csv = await page.request.get(`/api/admin/bookings/export?q=${reference}`);
    expect(csv.headers()["content-type"]).toContain("text/csv");
    expect(await csv.text()).toContain(reference);

    // Traveller sees the confirmed status and a notification.
    await traveller.goto("/account");
    await expect(traveller.locator("#bookings").getByText("Confirmed")).toBeVisible();
    await expect(traveller.locator("#notifications").getByText("Booking confirmed")).toBeVisible();
    await travellerContext.close();
  });

  test("subscribers can be listed, exported and removed", async ({ page }) => {
    const email = uniqueEmail("subscriber");
    await page.goto("/");
    await page.getByLabel("Email address").fill(email);
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByText(/You're subscribed/)).toBeVisible();

    await loginAsAdmin(page, "/admin/subscribers");
    await page.getByLabel("Search").fill(email);
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByRole("link", { name: email })).toBeVisible();
    const csv = await page.request.get(`/api/admin/subscribers/export?q=${encodeURIComponent(email)}`);
    expect(await csv.text()).toContain(email);
    await page.getByRole("button", { name: `Delete ${email}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("No subscribers match your search.")).toBeVisible();
  });

  test("site settings update the footer", async ({ page }) => {
    await loginAsAdmin(page, "/admin/settings");
    await page.getByLabel("Instagram URL").fill("http://insecure.example.com");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText("Instagram URL must be a valid https:// URL.")).toBeVisible();
    await page.getByLabel("Instagram URL").fill("https://www.instagram.com/travify.test");
    await page.getByLabel("Phone").fill("(+98) 900 000 0000");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page).toHaveURL(/notice=saved/);
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://www.instagram.com/travify.test");
    await expect(page.getByRole("link", { name: "(+98) 900 000 0000" }).first()).toBeVisible();
  });

  test("activity log records admin actions", async ({ page }) => {
    await loginAsAdmin(page, "/admin/activity");
    await page.getByLabel("Type").selectOption("destination");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText(/Deleted destination “Test Fjord Escape/).first()).toBeVisible();
  });
});
