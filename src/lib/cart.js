import "server-only";
import { cookies } from "next/headers";
import { prisma } from "./db.js";
import { CART_MAX_LINES, CART_MAX_QUANTITY } from "./constants.js";

/**
 * The shop cart lives in a cookie: a short list of [productId, quantity] pairs.
 * Visitors don't need an account to shop, and nothing is stored in the database
 * until they place an order. Prices are always read from the database, never from the cookie.
 */
export const CART_COOKIE = "travify_cart";

/** Guests can open the confirmation page of orders placed from this browser (references, dot separated). */
export const ORDERS_COOKIE = "travify_orders";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

/** @returns {Promise<{ productId: string, quantity: number }[]>} */
export async function readCartLines() {
  const raw = (await cookies()).get(CART_COOKIE)?.value;
  if (!raw) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const lines = [];
  for (const entry of parsed) {
    if (!Array.isArray(entry)) continue;
    const [productId, quantity] = entry;
    if (typeof productId !== "string" || productId.length === 0 || productId.length > 40) continue;
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    if (lines.some((l) => l.productId === productId)) continue;
    lines.push({ productId, quantity: Math.min(quantity, CART_MAX_QUANTITY) });
    if (lines.length >= CART_MAX_LINES) break;
  }
  return lines;
}

export async function writeCartLines(lines) {
  const store = await cookies();
  const clean = lines.filter((l) => l.quantity > 0).slice(0, CART_MAX_LINES);
  if (clean.length === 0) {
    store.delete(CART_COOKIE);
    return;
  }
  store.set(CART_COOKIE, JSON.stringify(clean.map((l) => [l.productId, l.quantity])), COOKIE_OPTIONS);
}

export async function clearCart() {
  (await cookies()).delete(CART_COOKIE);
}

const cartProduct = {
  id: true,
  slug: true,
  name: true,
  category: true,
  summary: true,
  price: true,
  icon: true,
  image: true,
  imageAlt: true,
};

/**
 * Cart lines joined with products that can still be ordered.
 * Lines for products that were unpublished or sold out are left out and counted in `unavailable`.
 */
export async function getCart() {
  const lines = await readCartLines();
  if (lines.length === 0) return { items: [], count: 0, subtotal: 0, unavailable: 0 };
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) }, published: true, inStock: true },
    select: cartProduct,
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  const items = lines
    .filter((l) => byId.has(l.productId))
    .map((l) => {
      const product = byId.get(l.productId);
      return { product, quantity: l.quantity, lineTotal: product.price * l.quantity };
    });
  return {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.lineTotal, 0),
    unavailable: lines.length - items.length,
  };
}
