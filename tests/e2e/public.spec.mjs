import { test, expect } from "@playwright/test";
import { isoDate, readReference, trackErrors, uniqueEmail } from "./helpers.mjs";

const PAGES = [
  { path: "/", title: /Travify \| Explore The World/ },
  { path: "/destinations", title: /Destinations \| Travify/ },
  { path: "/destinations/hallstatt-lakeside-village", title: /Hallstatt Lakeside Village \| Travify/ },
  { path: "/stays", title: /Stays \| Travify/ },
  { path: "/stays/coral-island-villa", title: /Coral Island Villa \| Travify/ },
  { path: "/blog", title: /Travel stories \| Travify/ },
  { path: "/blog/5-reasons-why-solo-travel-is-the-best-gift", title: /5 Reasons Why Solo Travel/ },
  { path: "/about", title: /About Us \| Travify/ },
  { path: "/credits", title: /Photo credits \| Travify/ },
  { path: "/shop", title: /Shop \| Travify/ },
  { path: "/shop/cabin-backpack-40l", title: /Cabin backpack, 40 litres \| Travify/ },
  { path: "/cart", title: /Your cart \| Travify/ },
  { path: "/contact", title: /Contact us \| Travify/ },
  { path: "/culture", title: /Culture notes \| Travify/ },
  { path: "/glossary", title: /Travel glossary \| Travify/ },
  { path: "/tutorials", title: /Tutorials \| Travify/ },
  { path: "/tutorials/plan-a-first-solo-trip", title: /Plan your first solo trip \| Travify/ },
  { path: "/free-content", title: /Free travel checklists \| Travify/ },
  { path: "/free-content/packing-checklist", title: /Packing checklist \| Travify/ },
  { path: "/privacy", title: /Privacy \| Travify/ },
  { path: "/login", title: /Sign in \| Travify/ },
  { path: "/signup", title: /Create an account \| Travify/ },
  { path: "/forgot-password", title: /Reset your password \| Travify/ },
];

test.describe("public pages", () => {
  for (const { path, title } of PAGES) {
    test(`${path} renders without errors and without horizontal overflow`, async ({ page }) => {
      const errors = trackErrors(page);
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
      }
      // Every image on the page must load.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
      });
      await page.waitForLoadState("networkidle");
      const broken = await page.evaluate(() =>
        [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc || img.src)
      );
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("legacy /Login URL redirects to /login", async ({ page }) => {
    await page.goto("/Login");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("unknown pages return 404 with the boarding-pass not-found screen", async ({ page }) => {
    for (const path of [
      "/destinations/does-not-exist",
      "/stays/nope",
      "/blog/nope",
      "/shop/nope",
      "/orders/ORD-ABCDEF",
      "/tutorials/nope",
      "/free-content/nope",
      "/totally-missing",
    ]) {
      const response = await page.goto(path);
      expect(response.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "This page doesn't exist" })).toBeVisible();
    }
    await page.getByRole("link", { name: "Back to home" }).click();
    await expect(page).toHaveURL("/");
  });

  test("sitemap and robots are generated", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const xml = await sitemap.text();
    expect(xml).toContain("/destinations/hallstatt-lakeside-village");
    expect(xml).toContain("/stays/coral-island-villa");
    expect(xml).toContain("/shop/steel-water-bottle");
    expect(xml).toContain("/tutorials/find-and-book-a-trip");
    expect(xml).toContain("/free-content/before-you-go-checklist");
    expect(xml).toContain("/privacy");
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Disallow: /admin");
  });
});

test.describe("navigation and search", () => {
  test("header turns solid on scroll and the nav highlights the current section", async ({ page }) => {
    await page.goto("/destinations");
    const header = page.locator("header[data-tone]");
    await expect(header).toHaveAttribute("data-tone", "overlay");
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Destinations" })).toHaveAttribute("aria-current", "page");
    await page.mouse.wheel(0, 800);
    await expect(header).toHaveAttribute("data-tone", "light");
  });

  test("header search suggests destinations and stays", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("combobox", { name: "Search destinations" });
    await search.fill("maldiv");
    await expect(page.getByRole("option", { name: /Coral Island Villa/ })).toBeVisible();
    await search.fill("norw");
    const option = page.getByRole("option", { name: /Geirangerfjord Scenic Cruise/ });
    await expect(option).toBeVisible();
    await option.click();
    await expect(page).toHaveURL(/\/destinations\/geirangerfjord-scenic-cruise$/);
    await expect(page.getByRole("heading", { level: 1, name: "Geirangerfjord Scenic Cruise" })).toBeVisible();
  });

  test("pressing Enter in the header search lists matching destinations", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("combobox", { name: "Search destinations" });
    await search.fill("australia");
    await search.press("Enter");
    await expect(page).toHaveURL(/\/destinations\?q=australia/);
    await expect(page.getByText("2 destinations match your search")).toBeVisible();
  });

  test("boarding-pass trip finder filters by landscape and keeps the chosen date", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Landscape", { exact: true }).selectOption("beach");
    await page.getByRole("button", { name: "Add dates" }).click();
    await page.getByLabel("When").fill(isoDate(30));
    await page.getByRole("button", { name: "Find trips" }).click();
    await expect(page).toHaveURL(/landscape=beach/);
    await expect(page.getByText("2 destinations match your search")).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Sunset Cruise in White Haven Beach" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Golden Coast Surf & Sand" })).toBeVisible();
    // Active filters can be removed one by one.
    await page.getByRole("link", { name: "Remove Beach filter" }).click();
    await expect(page).not.toHaveURL(/landscape=/);
  });

  test("landscape tiles and quick filters open filtered results", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /^Fjord/ }).click();
    await expect(page).toHaveURL(/landscape=fjord/);
    await expect(page.getByText("1 destination match your search")).toBeVisible();
    await page.getByRole("link", { name: "All landscapes" }).click();
    await expect(page.getByText(/^8 destinations$/)).toBeVisible();
  });

  test("sorting works on the destinations page", async ({ page }) => {
    await page.goto("/destinations");
    await page.getByLabel("Sort").selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page.locator("main ul li h2").first()).toHaveText("Sunset Cruise in White Haven Beach");
    await page.getByLabel("Sort").selectOption("price-desc");
    await expect(page.locator("main ul li h2").first()).toHaveText("Lofoten Islands Escape");
  });

  test("blog category tabs and search filter stories", async ({ page }) => {
    await page.goto("/blog");
    await page.getByRole("link", { name: "Guides", exact: true }).click();
    await expect(page).toHaveURL(/category=guides/);
    await expect(page.getByRole("heading", { level: 2, name: /Zanzibar/ })).toBeVisible();
    await expect(page.getByText("1 story")).toBeVisible();
    await page.getByLabel("Search stories").fill("customs");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByText(/0 stories/)).toBeVisible();
  });

  test("stay picks deck cycles through stays and links to stay pages", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#stays");
    await expect(section.getByRole("heading", { name: "Hotel Senggigi" })).toBeVisible();
    await section.getByRole("button", { name: "Next stay" }).click();
    await expect(section.getByText("2 / 3")).toBeVisible();
    await expect(section.getByRole("heading", { name: "Coral Island Villa" })).toBeVisible();
    await section.getByRole("button", { name: "Previous stay" }).click();
    await section.getByRole("button", { name: "Previous stay" }).click();
    await expect(section.getByText("3 / 3")).toBeVisible();
    await section.getByRole("link", { name: "View stay Ericeira Surf Lodge" }).click();
    await expect(page).toHaveURL(/\/stays\/ericeira-surf-lodge$/);
    await expect(page.getByRole("heading", { level: 2, name: "Amenities" })).toBeVisible();
  });

  test("testimonial rotation can be paused and stays still for reduced motion", async ({ page }) => {
    await page.goto("/");
    const quotes = page.getByRole("region", { name: "What travellers say" });
    await quotes.getByRole("button", { name: "Pause quote rotation" }).click();
    await expect(quotes.getByRole("button", { name: "Play quote rotation" })).toBeVisible();
    await quotes.getByRole("button", { name: "Play quote rotation" }).click();
    await expect(quotes.getByRole("button", { name: "Pause quote rotation" })).toBeVisible();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(quotes.getByRole("button", { name: "Play quote rotation" })).toBeVisible();
  });

  test("mobile menu drawer opens, navigates and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Site menu" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Sign in" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    await drawer.getByRole("link", { name: "Stories" }).click();
    await expect(page).toHaveURL(/\/blog$/);
  });

  test("mobile search sheet finds destinations", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    const sheet = page.getByRole("dialog", { name: "Search Travify" });
    await sheet.getByRole("combobox", { name: "Search destinations" }).fill("paris");
    await sheet.getByRole("option", { name: /Paris by the Seine/ }).click();
    await expect(page).toHaveURL(/\/destinations\/paris-by-the-seine$/);
  });

  test("notifications ask guests to sign in", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Notifications" }).click();
    await expect(page.getByText("Sign in to get updates about your bookings.")).toBeVisible();
  });

  test("footer links point to real pages", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("navigation", { name: "Footer" });
    const hrefs = await footer.getByRole("link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    for (const href of hrefs.filter((h) => h.startsWith("/"))) {
      const res = await page.request.get(href.split("#")[0]);
      expect(res.status(), href).toBe(200);
    }
    await page.getByRole("link", { name: "Photo credits" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Photo credits" })).toBeVisible();
    await page.getByRole("contentinfo").getByRole("link", { name: "Privacy", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
  });
});

test.describe("forms", () => {
  test("newsletter validates the email and stores subscriptions", async ({ page }) => {
    await page.goto("/");
    const email = page.getByLabel("Email address");
    await email.fill("not-an-email");
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await email.fill(uniqueEmail("news"));
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByText(/You're subscribed/)).toBeVisible();
  });

  test("guest can book a destination and gets a boarding-pass confirmation", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Book now for Sunset Cruise in White Haven Beach" }).click();
    const dialog = page.getByRole("dialog", { name: "Book Sunset Cruise in White Haven Beach" });
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "Send booking request" }).click();
    await expect(dialog.getByText("Full name is required.")).toBeVisible();
    await expect(dialog.getByText("Travel date is required.")).toBeVisible();

    await dialog.getByLabel("Full name").fill("Guest Traveller");
    await dialog.getByLabel("Email").fill(uniqueEmail("guest"));
    await dialog.getByLabel("Travel date").fill(isoDate(45));
    await dialog.getByLabel("Guests").fill("3");
    await expect(dialog.getByText("$747")).toBeVisible(); // 3 × $249
    await dialog.getByRole("button", { name: "Send booking request" }).click();

    const reference = await readReference(page);
    expect(reference).toMatch(/^TRV-/);
    const done = page.getByRole("dialog", { name: "Booking request sent" });
    await expect(done.getByText("Sunset Cruise in White Haven Beach")).toBeVisible();
    await done.getByRole("button", { name: "Done" }).click();
    await expect(done).toBeHidden();
  });

  test("guest can book a stay with nights", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Book this stay at Hotel Senggigi" }).click();
    const dialog = page.getByRole("dialog", { name: "Book Hotel Senggigi" });
    await dialog.getByLabel("Full name").fill("Stay Guest");
    await dialog.getByLabel("Email").fill(uniqueEmail("stay"));
    await dialog.getByLabel("Check-in date").fill(isoDate(20));
    await dialog.getByLabel("Nights").fill("4");
    await expect(dialog.getByText("$480")).toBeVisible(); // 4 × $120
    await dialog.getByRole("button", { name: "Send booking request" }).click();
    await readReference(page);
  });

  test("phones get a sticky booking bar on stay and destination pages", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/stays/ericeira-surf-lodge");
    const bar = page.getByRole("button", { name: "Book now Ericeira Surf Lodge" });
    await expect(bar).toBeVisible();
    await bar.click();
    await expect(page.getByRole("dialog", { name: "Book Ericeira Surf Lodge" })).toBeVisible();
  });

  test("past travel dates are rejected", async ({ page }) => {
    await page.goto("/destinations/paris-by-the-seine");
    await page.getByRole("button", { name: "Request booking" }).click();
    const dialog = page.getByRole("dialog", { name: "Book Paris by the Seine" });
    await dialog.getByLabel("Full name").fill("Late Traveller");
    await dialog.getByLabel("Email").fill(uniqueEmail("late"));
    await dialog.getByLabel("Travel date").evaluate((el) => el.removeAttribute("min"));
    await dialog.getByLabel("Travel date").fill("2020-01-01");
    await dialog.getByRole("button", { name: "Send booking request" }).click();
    await expect(dialog.getByText("Travel date cannot be in the past.")).toBeVisible();
  });
});
