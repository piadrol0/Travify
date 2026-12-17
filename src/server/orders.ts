import "server-only";
import { cookies } from "next/headers";
import { getProduct, type Product } from "@/content/products";
import { cookieOptions, getUser } from "./auth";
import { query } from "./db";
import { holdsKey } from "./references";

export const MAX_QUANTITY = 10;
const COOKIE = "travify_cart";

export type CartLine = { product: Product; quantity: number };

export type OrderItem = { slug: string; name: string; price: number; quantity: number };

export type Order = {
  ref: string;
  user_id: string | null;
  items: OrderItem[];
  total: number;
  name: string;
  email: string;
  address: string;
  status: "received" | "completed" | "cancelled";
  created_at: number;
};

type OrderRow = Omit<Order, "items"> & { items: string; access_key: string };

/** The cart lives in a cookie. Prices always come from the product list, never from the browser. */
export async function getCart(): Promise<CartLine[]> {
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  return raw.split("~").flatMap((part) => {
    const [slug, amount] = part.split(".");
    const product = getProduct(slug);
    const quantity = Math.min(MAX_QUANTITY, Math.floor(Number(amount)));
    return product && quantity > 0 ? [{ product, quantity }] : [];
  });
}

export async function saveCart(lines: CartLine[]) {
  const jar = await cookies();
  if (lines.length === 0) jar.delete(COOKIE);
  else jar.set(COOKIE, lines.map((l) => `${l.product.slug}.${l.quantity}`).join("~"), cookieOptions);
}

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

const toOrder = ({ access_key: _, items, ...row }: OrderRow): Order => ({ ...row, items: JSON.parse(items) });

/** Returns an order only to its owner, an admin, or the browser that made it. */
export async function getOrder(ref: string): Promise<Order | null> {
  const [row] = await query<OrderRow>("SELECT * FROM orders WHERE ref = ?", [ref]);
  if (!row) return null;
  const user = await getUser();
  const allowed = user?.role === "admin" || (user && user.id === row.user_id) || (await holdsKey(ref, row.access_key));
  return allowed ? toOrder(row) : null;
}

export async function listOrdersFor(userId: string) {
  const rows = await query<OrderRow>("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [userId]);
  return rows.map(toOrder);
}

export async function listAllOrders() {
  return (await query<OrderRow>("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200")).map(toOrder);
}
