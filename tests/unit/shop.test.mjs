import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addToCartSchema,
  cartQuantitySchema,
  messageSchema,
  orderSchema,
  orderUpdateSchema,
  productSchema,
} from "../../src/lib/validation.js";
import { CART_MAX_QUANTITY, PRODUCT_CATEGORIES, productCategoryFromSlug, productCategorySlug } from "../../src/lib/constants.js";
import { generateBookingReference, generateOrderReference } from "../../src/lib/tokens.js";
import { checklists, getChecklist } from "../../src/content/checklists.js";
import { cultureGuides } from "../../src/content/culture.js";
import { glossary } from "../../src/content/glossary.js";
import { getTutorial, tutorials } from "../../src/content/tutorials.js";

const errorFields = (r) => r.error.issues.map((i) => i.path[0]);

test("cart quantities stay between the limits", () => {
  assert.equal(addToCartSchema.safeParse({ productId: "p1", quantity: "2" }).data.quantity, 2);
  assert.equal(addToCartSchema.safeParse({ productId: "p1", quantity: "0" }).success, false);
  assert.equal(addToCartSchema.safeParse({ productId: "p1", quantity: String(CART_MAX_QUANTITY + 1) }).success, false);
  assert.equal(addToCartSchema.safeParse({ productId: "p1", quantity: "1.5" }).success, false);
  // 0 is allowed in the cart, where it removes the line.
  assert.equal(cartQuantitySchema.safeParse({ productId: "p1", quantity: "0" }).data.quantity, 0);
});

test("order requests need a name, a valid email and a real delivery address", () => {
  const base = { fullName: "Jo Doe", email: " JO@Example.com ", phone: "", address: "1 Harbour Road, Lisbon", note: "" };
  const ok = orderSchema.safeParse(base);
  assert.equal(ok.success, true);
  assert.equal(ok.data.email, "jo@example.com");
  assert.equal(ok.data.phone, undefined);
  assert.deepEqual(errorFields(orderSchema.safeParse({ ...base, address: "Lisbon" })), ["address"]);
  assert.deepEqual(errorFields(orderSchema.safeParse({ ...base, email: "jo@" })), ["email"]);
  assert.equal(orderSchema.safeParse({ ...base, note: "x".repeat(1001) }).success, false);
});

test("contact messages accept booking and order references in any case", () => {
  const base = { topic: "order", name: "Jo Doe", email: "jo@example.com", body: "Where is my parcel, please?" };
  assert.equal(messageSchema.safeParse(base).success, true);
  assert.equal(messageSchema.safeParse({ ...base, reference: " ord-4fj8kp " }).data.reference, "ORD-4FJ8KP");
  assert.equal(messageSchema.safeParse({ ...base, reference: "" }).data.reference, undefined);
  assert.equal(messageSchema.safeParse({ ...base, reference: "ord-4fj8kp" }).data.reference, "ORD-4FJ8KP");
  assert.equal(messageSchema.safeParse({ ...base, reference: "trv-7kq2m9" }).data.reference, "TRV-7KQ2M9");
  assert.deepEqual(errorFields(messageSchema.safeParse({ ...base, reference: "ABC-123456" })), ["reference"]);
  assert.deepEqual(errorFields(messageSchema.safeParse({ ...base, topic: "spam" })), ["topic"]);
  assert.deepEqual(errorFields(messageSchema.safeParse({ ...base, body: "Hi" })), ["body"]);
});

test("products need a whole-dollar price, a category and an icon", () => {
  const base = {
    name: "Packing cubes",
    category: "BAGS",
    price: "18",
    summary: "Three zip cubes that keep a bag in order.",
    details: "Recycled nylon\n\nThree sizes\n",
    icon: "backpack",
    inStock: "on",
    published: "on",
    sortOrder: "",
  };
  const ok = productSchema.safeParse(base);
  assert.equal(ok.success, true);
  assert.equal(ok.data.price, 18);
  assert.deepEqual(ok.data.details, ["Recycled nylon", "Three sizes"]);
  assert.deepEqual(errorFields(productSchema.safeParse({ ...base, price: "18.50" })), ["price"]);
  assert.deepEqual(errorFields(productSchema.safeParse({ ...base, price: "" })), ["price"]);
  assert.deepEqual(errorFields(productSchema.safeParse({ ...base, category: "FOOD" })), ["category"]);
  assert.deepEqual(errorFields(productSchema.safeParse({ ...base, icon: "rocket" })), ["icon"]);
  assert.equal(orderUpdateSchema.safeParse({ status: "SHIPPED" }).success, true);
  assert.equal(orderUpdateSchema.safeParse({ status: "LOST" }).success, false);
});

test("category slugs round-trip", () => {
  for (const c of PRODUCT_CATEGORIES) assert.equal(productCategoryFromSlug(productCategorySlug(c.value)), c.value);
  assert.equal(productCategoryFromSlug("nope"), null);
});

test("order and booking references use their own prefixes and an unambiguous alphabet", () => {
  for (let i = 0; i < 200; i++) {
    assert.match(generateOrderReference(), /^ORD-[2-9A-HJ-NP-Z]{6}$/);
    assert.match(generateBookingReference(), /^TRV-[2-9A-HJ-NP-Z]{6}$/);
  }
});

test("content modules are complete and have unique slugs", () => {
  const unique = (list) => new Set(list).size === list.length;
  assert.ok(unique(tutorials.map((t) => t.slug)));
  assert.ok(unique(checklists.map((c) => c.slug)));
  assert.ok(unique(cultureGuides.map((g) => g.id)));
  assert.ok(unique(glossary.map((g) => g.term.toLowerCase())));
  const terms = glossary.map((g) => g.term);
  assert.deepEqual(terms, [...terms].sort((a, b) => a.localeCompare(b)), "glossary is alphabetical");
  for (const t of tutorials) {
    assert.ok(t.steps.length >= 3, t.slug);
    assert.ok(t.next.href.startsWith("/"), t.slug);
  }
  for (const c of checklists) {
    const items = c.groups.flatMap((g) => g.items);
    assert.ok(unique(items), `${c.slug} items are unique (ticks are stored by item text)`);
  }
  for (const g of cultureGuides) assert.ok(g.greeting && g.table && g.goodToKnow && g.phrase.text && g.phrase.lang, g.id);
  assert.equal(getTutorial("nope"), null);
  assert.equal(getChecklist("nope"), null);
});
