import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, TextArea, TextField } from "@/components/action-form";
import { Loading, PageHeader } from "@/components/page-header";
import { ProductTile } from "@/components/product-tile";
import { QuantitySelect } from "@/components/quantity-select";
import { money } from "@/lib/format";
import { placeOrder, setQuantity } from "@/server/actions/shop";
import { getUser } from "@/server/auth";
import { cartTotal, getCart, MAX_QUANTITY } from "@/server/orders";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your Travify cart and place your order.",
  robots: { index: false },
};

async function Cart() {
  const [lines, user] = await Promise.all([getCart(), getUser()]);
  if (lines.length === 0) {
    return (
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-foam p-7">
          <p className="text-lg">Your cart is empty.</p>
          <Link href="/shop" className="btn btn-primary">
            Visit the shop
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="wrap grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <div>
        <ul className="divide-y divide-line border-y border-line">
          {lines.map(({ product, quantity }) => (
            <li key={product.slug} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
              <ProductTile product={product} className="size-20 shrink-0" />
              <div className="min-w-40 flex-1">
                <h2 className="text-xl leading-tight">
                  <Link href={`/shop/${product.slug}`} className="hover:underline">
                    {product.name}
                  </Link>
                </h2>
                <p className="text-ink-soft">{money(product.price)} each</p>
              </div>
              <QuantitySelect slug={product.slug} name={product.name} quantity={quantity} max={MAX_QUANTITY} />
              <p className="w-16 text-right text-lg font-semibold">{money(product.price * quantity)}</p>
              <form action={setQuantity}>
                <input type="hidden" name="product" value={product.slug} />
                <input type="hidden" name="quantity" value="0" />
                <button type="submit" className="link min-h-11">
                  Remove<span className="sr-only"> {product.name}</span>
                </button>
              </form>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex justify-between text-2xl font-semibold">
          <span>Total</span>
          <span>{money(cartTotal(lines))}</span>
        </p>
        <p className="mt-1 text-ink-soft">Delivery is agreed with you after you order.</p>
      </div>
      <section className="rounded-2xl bg-foam p-6 sm:p-8">
        <h2 className="mb-5 text-2xl">Delivery details</h2>
        <ActionForm
          action={placeOrder}
          submitLabel="Place order"
          pendingLabel="Placing order…"
          buttonClassName="btn btn-primary w-full"
        >
          <TextField label="Full name" name="name" autoComplete="name" defaultValue={user?.name} required />
          <TextField label="Email" name="email" type="email" autoComplete="email" defaultValue={user?.email} required />
          <TextArea label="Delivery address" name="address" rows={4} autoComplete="street-address" required />
          <p className="text-sm text-ink-soft">
            You don&apos;t pay now. We contact you to arrange payment and delivery.
          </p>
        </ActionForm>
      </section>
    </div>
  );
}

export default function CartPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Your cart" />
      <Suspense fallback={<Loading label="Loading your cart…" />}>
        <Cart />
      </Suspense>
    </div>
  );
}
