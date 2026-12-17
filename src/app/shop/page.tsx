import type { Metadata } from "next";
import Link from "next/link";
import { AddToCart } from "@/components/add-to-cart";
import { PageHeader } from "@/components/page-header";
import { ProductTile } from "@/components/product-tile";
import { products } from "@/content/products";
import { money } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shop",
  description: "Eight useful things for a trip: bags, snorkelling gear and what you need on the road.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Shop">Eight things that earn their place in a small bag.</PageHeader>
      <ul className="wrap grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.slug} className="group relative flex flex-col">
            <ProductTile product={product} className="aspect-square" />
            <h2 className="mt-4 text-xl leading-tight">
              <Link
                href={`/shop/${product.slug}`}
                className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
              >
                {product.name}
              </Link>
            </h2>
            <p className="mt-1 text-ink-soft">{product.summary}</p>
            <p className="mb-4 mt-2 text-xl font-semibold">{money(product.price)}</p>
            <div className="mt-auto">
              <AddToCart slug={product.slug} name={product.name} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
