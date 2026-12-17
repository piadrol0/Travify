"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getProduct } from "@/content/products";
import type { FormState } from "@/lib/form-state";
import { getUser } from "../auth";
import { run } from "../db";
import { failed, fields, isBot, parse, tooMany } from "../forms";
import { notify } from "../notifications";
import { cartTotal, getCart, MAX_QUANTITY, saveCart } from "../orders";
import { isRateLimited } from "../rate-limit";
import { refreshPersonalPages } from "../refresh";
import { newAccessKey, newReference, rememberReference } from "../references";

export async function addToCart(_: FormState, formData: FormData): Promise<FormState> {
  const product = getProduct(String(formData.get("product")));
  if (!product) return { status: "error", message: "This item is no longer available." };
  const lines = await getCart();
  const line = lines.find((l) => l.product.slug === product.slug);
  if (line && line.quantity >= MAX_QUANTITY) {
    return { status: "error", message: `You can order up to ${MAX_QUANTITY} of each item.` };
  }
  if (line) line.quantity += 1;
  else lines.push({ product, quantity: 1 });
  await saveCart(lines);
  refreshPersonalPages();
  return { status: "success", message: "Added to your cart." };
}

export async function setQuantity(formData: FormData) {
  const slug = String(formData.get("product"));
  const quantity = Number(formData.get("quantity"));
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QUANTITY) return;
  const lines = await getCart();
  await saveCart(
    lines.flatMap((line) => (line.product.slug !== slug ? [line] : quantity ? [{ ...line, quantity }] : [])),
  );
  refreshPersonalPages();
}

export async function placeOrder(_: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: "success", message: "Thanks." };
  const { data, state } = parse(
    z.object({
      name: fields.name,
      email: fields.email,
      address: z.string().trim().min(10, "Enter your full delivery address.").max(500, "Use 500 characters or fewer."),
    }),
    formData,
  );
  if (state) return state;
  const lines = await getCart();
  if (lines.length === 0) return failed("Your cart is empty. Add something first.", formData);
  if (await isRateLimited("order", 20, 60)) return tooMany(formData);

  const user = await getUser();
  const ref = newReference("S");
  const key = newAccessKey();
  const items = lines.map(({ product, quantity }) => ({
    slug: product.slug,
    name: product.name,
    price: product.price,
    quantity,
  }));
  await run(
    "INSERT INTO orders (ref, access_key, user_id, items, total, name, email, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [ref, key, user?.id ?? null, JSON.stringify(items), cartTotal(lines), data.name, data.email, data.address],
  );
  await saveCart([]);
  if (user)
    await notify(
      user.id,
      `Order ${ref} received`,
      "We'll be in touch to arrange payment and delivery.",
      `/orders/${ref}`,
    );
  else await rememberReference(ref, key);
  refreshPersonalPages();
  redirect(`/orders/${ref}`);
}
