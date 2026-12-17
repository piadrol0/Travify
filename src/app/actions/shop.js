"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { addToCartSchema, cartQuantitySchema, orderSchema, parseForm } from "@/lib/validation";
import { ipLimit, rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { generateOrderReference } from "@/lib/tokens";
import { logActivity } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { ORDERS_COOKIE, clearCart, getCart, readCartLines, writeCartLines } from "@/lib/cart";
import { CART_MAX_LINES, CART_MAX_QUANTITY } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

/** Add a product to the cart cookie (or increase its quantity). */
export async function addToCartAction(_prevState, formData) {
  const parsed = parseForm(addToCartSchema, formData);
  if (!parsed.success) {
    return { ok: false, error: parsed.fieldErrors.quantity || "Choose a quantity." };
  }
  const { productId, quantity } = parsed.data;
  const product = await prisma.product.findFirst({
    where: { id: productId, published: true },
    select: { id: true, name: true, inStock: true },
  });
  if (!product) return { ok: false, error: "This product is no longer available." };
  if (!product.inStock) return { ok: false, error: `${product.name} is out of stock.` };

  const lines = await readCartLines();
  const existing = lines.find((l) => l.productId === product.id);
  if (!existing && lines.length >= CART_MAX_LINES) {
    return { ok: false, error: "Your cart is full. Place this order first, then start another." };
  }
  let total = quantity;
  if (existing) {
    total = Math.min(existing.quantity + quantity, CART_MAX_QUANTITY);
    existing.quantity = total;
  } else {
    lines.push({ productId: product.id, quantity });
  }
  await writeCartLines(lines);
  revalidatePath("/cart");
  const capped = existing && total === CART_MAX_QUANTITY;
  return {
    ok: true,
    message: capped
      ? `You now have ${CART_MAX_QUANTITY} of ${product.name} in your cart, the most for one order.`
      : `${product.name} is in your cart.`,
    at: Date.now(),
  };
}

/** Change a cart line's quantity; quantity 0 removes it. Works without JavaScript. */
export async function updateCartLineAction(formData) {
  const parsed = parseForm(cartQuantitySchema, formData);
  if (parsed.success) {
    const { productId, quantity } = parsed.data;
    const lines = await readCartLines();
    await writeCartLines(lines.map((l) => (l.productId === productId ? { ...l, quantity } : l)));
  }
  revalidatePath("/cart");
}

/** Turn the cart into an order request. No payment is taken: the team confirms by email or phone. */
export async function placeOrderAction(_prevState, formData) {
  const parsed = parseForm(orderSchema, formData);
  if (!parsed.success) {
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors: parsed.fieldErrors, values: parsed.values };
  }
  const data = parsed.data;

  const cart = await getCart();
  if (cart.items.length === 0) {
    return { ok: false, error: "Your cart is empty. Add something from the shop first.", values: parsed.values };
  }
  // The visitor saw the cart they confirmed; if the total moved since (a price change), ask again.
  const seenTotal = Number(formData.get("expectedSubtotal"));
  if (Number.isFinite(seenTotal) && seenTotal !== cart.subtotal) {
    return {
      ok: false,
      error: `Your cart changed to ${formatPrice(cart.subtotal)} while you were checking out. Check the items above, then place the order again.`,
      values: parsed.values,
    };
  }

  const ip = await getClientIp();
  const limit = await rateLimit(`order:ip:${ip}`, ipLimit(6), 30 * 60);
  if (!limit.ok) {
    return { ok: false, error: "You have placed several orders in a short time. Please try again a little later.", values: parsed.values };
  }

  const user = await getCurrentUser();
  let order;
  for (let attempt = 0; attempt < 5 && !order; attempt++) {
    try {
      order = await prisma.order.create({
        data: {
          reference: generateOrderReference(),
          userId: user?.id ?? null,
          fullName: data.fullName,
          email: data.email,
          phone: data.phone ?? null,
          address: data.address,
          note: data.note ?? null,
          subtotal: cart.subtotal,
          items: {
            create: cart.items.map((i) => ({
              productId: i.product.id,
              name: i.product.name,
              unitPrice: i.product.price,
              quantity: i.quantity,
            })),
          },
        },
        select: { id: true, reference: true },
      });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
    }
  }
  if (!order) {
    return { ok: false, error: "We could not save your order. Please try again.", values: parsed.values };
  }

  await clearCart();
  const store = await cookies();
  const recent = (store.get(ORDERS_COOKIE)?.value || "").split(".").filter((r) => /^ORD-[2-9A-HJ-NP-Z]{6}$/.test(r));
  store.set(ORDERS_COOKIE, [order.reference, ...recent].slice(0, 5).join("."), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/orders",
    maxAge: 60 * 60 * 24 * 90,
  });

  const itemCount = cart.count;
  await logActivity({
    actorId: user?.id ?? null,
    action: "order.created",
    entity: "Order",
    entityId: order.id,
    summary: `New order ${order.reference}: ${itemCount} item${itemCount === 1 ? "" : "s"}, ${formatPrice(cart.subtotal)}`,
  });
  if (user) {
    await notifyUser(user.id, {
      title: "Order received",
      body: `${order.reference}, ${formatPrice(cart.subtotal)}. We'll contact you to arrange payment and delivery.`,
      link: `/orders/${order.reference}`,
    });
  }
  revalidatePath("/cart");
  redirect(`/orders/${order.reference}?placed=1`);
}

/** Travellers can cancel their own orders while they are still pending. */
export async function cancelMyOrderAction(_prevState, formData) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  const id = String(formData.get("id") || "");
  const order = await prisma.order.findFirst({ where: { id, userId: user.id }, select: { id: true, reference: true, status: true } });
  if (!order) return { ok: false, error: "Order not found." };
  if (order.status !== "PENDING") return { ok: false, error: "Only pending orders can be cancelled online. Please contact us." };
  const res = await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "CANCELLED" } });
  if (res.count === 0) return { ok: false, error: "This order was just updated by our team. Refresh the page to see its status." };
  await logActivity({
    actorId: user.id,
    action: "order.cancelled_by_customer",
    entity: "Order",
    entityId: order.id,
    summary: `${user.name} cancelled ${order.reference}`,
  });
  await notifyUser(user.id, {
    title: "Order cancelled",
    body: `${order.reference} was cancelled. Nothing was charged.`,
    link: `/orders/${order.reference}`,
  });
  revalidatePath("/account");
  revalidatePath(`/orders/${order.reference}`);
  return { ok: true };
}
