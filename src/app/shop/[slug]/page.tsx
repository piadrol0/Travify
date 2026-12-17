import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { ProductTile } from "@/components/product-tile";
import { getProduct, products } from "@/content/products";
import { money } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return { title: "Page not found" };
  return { title: product.name, description: product.summary, alternates: { canonical: `/shop/${product.slug}` } };
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  return (
    <div className="wrap pb-24 pt-8">
      <Link href="/shop" className="link">
        Back to the shop
      </Link>
      <div className="mt-8 grid items-center gap-10 md:grid-cols-2 lg:gap-20">
        <ProductTile product={product} className="aspect-square" />
        <div>
          <h1 className="text-title">{product.name}</h1>
          <p className="mt-5 max-w-[45ch] text-xl">{product.summary}</p>
          <p className="mt-6 font-display text-4xl font-semibold">{money(product.price)}</p>
          <div className="mt-5">
            <AddToCart slug={product.slug} name={product.name} />
          </div>
          <h2 className="mt-10 text-2xl">Details</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-lagoon">
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
