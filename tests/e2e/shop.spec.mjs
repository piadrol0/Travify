import { test, expect } from "@playwright/test";
import { ADMIN, login, signup, trackErrors, uniqueEmail } from "./helpers.mjs";

const PASSWORD = "ShopperPass2026";

/** Places the order on the cart page and returns its ORD- reference. */
async function placeOrder(page, { name, email, address = "12 Rua das Flores, 1200-195 Lisbon, Portugal" } = {}) {
  if (name) await page.getByLabel("Full name").fill(name);
  if (email) await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Delivery address").fill(address);
  await page.getByRole("button", { name: "Place order request" }).click();
  await expect(page).toHaveURL(/\/orders\/ORD-[2-9A-HJ-NP-Z]{6}\?placed=1$/);
  await expect(page.getByRole("heading", { level: 1, name: "Thank you for your order" })).toBeVisible();
  return page.url().match(/ORD-[2-9A-HJ-NP-Z]{6}/)[0];
}

test.describe("shop", () => {
  test("category chips filter the products", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByText("8 products")).toBeVisible();
    await page.getByRole("link", { name: "On the water" }).click();
    await expect(page).toHaveURL(/\/shop\?category=water$/);
    await expect(page.getByRole("heading", { name: "Snorkel and mask set" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Cabin backpack, 40 litres" })).toHaveCount(0);
  });

  test("guest fills a cart, changes quantities and sends an order request", async ({ page, browser }) => {
    const errors = trackErrors(page);
    await page.goto("/shop/steel-water-bottle");
    await page.getByLabel("Quantity").selectOption("2");
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await expect(page.getByText("Steel water bottle, 750 ml is in your cart.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();

    await page.goto("/shop");
    await page.getByRole("button", { name: "Add to cart Quick-dry towel" }).click();
    await expect(page.getByRole("link", { name: "Cart, 3 items" })).toBeVisible();

    await page.getByRole("link", { name: "Cart, 3 items" }).click();
    await expect(page).toHaveURL(/\/cart$/);
    const summary = page.getByRole("region", { name: "Order request" });
    await expect(summary.getByText("$80")).toBeVisible(); // 2 × $29 + $22

    await page.getByLabel("Quantity of Quick-dry towel").selectOption("3");
    await expect(summary.getByText("$124")).toBeVisible(); // 2 × $29 + 3 × $22
    await expect(page.getByLabel("Quantity of Quick-dry towel")).toHaveValue("3");
    await page.getByRole("button", { name: "Remove Steel water bottle, 750 ml" }).click();
    await expect(summary.getByText("$66")).toBeVisible();
    await expect(page.getByRole("link", { name: "Cart, 3 items" })).toBeVisible();

    // Validation keeps what was typed.
    await page.getByLabel("Full name").fill("Gina Guest");
    await page.getByLabel("Email", { exact: true }).fill(uniqueEmail("guest"));
    await page.getByLabel("Delivery address").fill("Lisbon");
    await page.getByRole("button", { name: "Place order request" }).click();
    await expect(page.getByText("Delivery address must be at least 10 characters.")).toBeVisible();
    await expect(page.getByLabel("Full name")).toHaveValue("Gina Guest");

    const reference = await placeOrder(page);
    await expect(page.getByText("3 × $22")).toBeVisible();
    await expect(page.getByText("Pending").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^Cart, / })).toHaveCount(0);
    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();

    // This browser can reopen the order; nobody else can.
    await page.goto(`/orders/${reference}`);
    await expect(page.getByRole("heading", { level: 1, name: `Order ${reference}` })).toBeVisible();
    const stranger = await browser.newContext();
    const strangerPage = await stranger.newPage();
    expect((await strangerPage.goto(`/orders/${reference}`)).status()).toBe(404);
    await stranger.close();
    expect(errors).toEqual([]);
  });

  test("checkout refuses an empty cart and a changed price", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Place order request" })).toHaveCount(0);

    await page.goto("/shop/sun-hat");
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await expect(page.getByText(/is in your cart/)).toBeVisible();
    await page.goto("/cart");
    // Simulate the cart changing in another tab after this page was loaded.
    await page.locator('input[name="expectedSubtotal"]').evaluate((input) => (input.value = "1"));
    await page.getByLabel("Full name").fill("Pat Price");
    await page.getByLabel("Email", { exact: true }).fill(uniqueEmail("price"));
    await page.getByLabel("Delivery address").fill("3 Station Road, Bergen, Norway");
    await page.getByRole("button", { name: "Place order request" }).click();
    await expect(page.getByText(/Your cart changed/)).toBeVisible();
    await expect(page).toHaveURL(/\/cart$/);
  });

  test("traveller orders, cancels one, and is notified when the team confirms another", async ({ page, browser }) => {
    const email = uniqueEmail("shopper");
    await signup(page, { name: "Sam Shopper", email, password: PASSWORD });

    // First order: cancelled by the traveller.
    await page.goto("/shop/waterproof-map-case");
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: "View cart and check out" }).click();
    await expect(page.getByLabel("Full name")).toHaveValue("Sam Shopper");
    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(email);
    const first = await placeOrder(page);
    await page.getByRole("button", { name: "Cancel order" }).click();
    await page.getByRole("dialog", { name: "Cancel this order?" }).getByRole("button", { name: "Cancel order" }).click();
    await expect(page.getByText("Cancelled").first()).toBeVisible();

    // Second order: confirmed by the team.
    await page.goto("/shop/cabin-backpack-40l");
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: "View cart and check out" }).click();
    const second = await placeOrder(page);

    await page.goto("/account");
    const orders = page.locator("#orders");
    await expect(orders.getByText(first).first()).toBeVisible();
    await expect(orders.getByText(second).first()).toBeVisible();
    await expect(orders.getByRole("button", { name: `Cancel order ${second}` })).toBeVisible();
    await expect(orders.getByRole("button", { name: `Cancel order ${first}` })).toHaveCount(0);

    const adminContext = await browser.newContext();
    const admin = await adminContext.newPage();
    await login(admin, ADMIN.email, ADMIN.password, "/admin/orders");
    await expect(admin.getByRole("link", { name: /^Orders \d+ pending$/ })).toBeVisible();
    await admin.goto(`/admin/orders?q=${second}`);
    await admin.getByRole("link", { name: `Open order ${second}` }).click();
    await expect(admin.getByRole("heading", { level: 1, name: `Order ${second}` })).toBeVisible();
    await expect(admin.getByText("Sam Shopper").first()).toBeVisible();
    await admin.getByLabel("Status").selectOption("CONFIRMED");
    await admin.getByLabel("Internal note").fill("Ships Monday from Lisbon.");
    await admin.getByRole("button", { name: "Save changes" }).click();
    await expect(admin).toHaveURL(/notice=updated/);
    await expect(admin.getByText(`${second}: Pending → Confirmed`)).toBeVisible();
    const csv = await admin.request.get("/api/admin/orders/export");
    expect(csv.ok()).toBeTruthy();
    expect(await csv.text()).toContain(second);
    await adminContext.close();

    await page.reload();
    await expect(orders.getByRole("button", { name: `Cancel order ${second}` })).toHaveCount(0);
    await expect(page.locator("#notifications").getByText("Order confirmed")).toBeVisible();
    await page.goto(`/orders/${second}`);
    await expect(page.getByText("Confirmed").first()).toBeVisible();
    await expect(page.getByText("Ships Monday")).toHaveCount(0); // internal notes stay internal
  });

  test("admin adds a product, marks it out of stock and deletes it", async ({ page }) => {
    const name = `Packing cubes ${Date.now()}`;
    await login(page, ADMIN.email, ADMIN.password, "/admin/products/new");
    await expect(page).toHaveURL(/\/admin\/products\/new$/);
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Category").selectOption("BAGS");
    await page.getByLabel("Price (USD)").fill("18.5");
    await page.getByLabel("Summary").fill("Three zip cubes that keep a bag in order.");
    await page.getByLabel("Details").fill("Recycled nylon\nThree sizes");
    await page.getByLabel("Icon").selectOption("backpack");
    await page.getByRole("button", { name: "Create product" }).click();
    await expect(page.getByText("Price must be a whole number of dollars.")).toBeVisible();
    await page.getByLabel("Price (USD)").fill("18");
    await page.getByRole("button", { name: "Create product" }).click();
    await expect(page).toHaveURL(/\/admin\/products\?notice=created/);

    await page.goto("/shop?category=bags");
    await page.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(page.getByText("Recycled nylon")).toBeVisible();
    const productUrl = page.url();

    await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
    await page.getByRole("link", { name: `Edit ${name}` }).click();
    await page.getByRole("checkbox", { name: /In stock/ }).uncheck();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/notice=updated/);
    await page.goto(productUrl);
    await expect(page.getByText(/Out of stock for now/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to cart", exact: true })).toHaveCount(0);

    await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
    await page.getByRole("button", { name: `Delete “${name}”` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("link", { name: `Edit ${name}` })).toHaveCount(0);
    expect((await page.goto(productUrl)).status()).toBe(404);
  });
});
