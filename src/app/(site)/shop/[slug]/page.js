import Link from "next/link";
import { notFound } from "next/navigation";
import { IoCheckmarkCircle, IoCheckmarkCircleOutline } from "react-icons/io5";
import PageHero from "@/components/site/PageHero";
import ProductTile from "@/components/shop/ProductTile";
import ProductCard from "@/components/shop/ProductCard";
import AddToCartForm from "@/components/shop/AddToCartForm";
import detail from "@/components/destinations/Detail.module.css";
import aside from "@/components/booking/BookingAside.module.css";
import styles from "@/components/shop/Shop.module.css";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/public";
import { PRODUCT_CATEGORY_LABELS, productCategorySlug } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";

const ASSURANCES = ["Nothing is charged on the website", "We confirm stock and delivery with you first", "Cancel pending orders from your account"];

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  return { title: p.name, description: p.summary, alternates: { canonical: `/shop/${p.slug}` } };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const related = await getRelatedProducts(p);
  const categoryLabel = PRODUCT_CATEGORY_LABELS[p.category];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.summary,
    category: categoryLabel,
    ...(p.image && { image: `${getSiteUrl()}${p.image}` }),
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "USD",
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${getSiteUrl()}/shop/${p.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        title={p.name}
        image="/images/blog/solo-hiker-alps.jpg"
        crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: p.name }]}
      >
        <ul className={detail.heroFacts}>
          <li>
            <Link href={`/shop?category=${productCategorySlug(p.category)}`} className={styles.heroLink}>
              {categoryLabel}
            </Link>
          </li>
          <li>{formatPrice(p.price)}</li>
        </ul>
      </PageHero>

      <div className={`tv-container ${detail.layout}`}>
        <article>
          <ProductTile product={p} priority sizes="(max-width: 1023px) 92vw, 760px" className={styles.productTile} />
          <p className={`${detail.lead} ${styles.productLead}`}>
            {p.summary}
          </p>
          {p.details?.length > 0 && (
            <section className={detail.block} aria-labelledby="details-title">
              <h2 id="details-title" className={detail.blockTitle}>
                Details
              </h2>
              <ul className={detail.included}>
                {p.details.map((d) => (
                  <li key={d}>
                    <IoCheckmarkCircle aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside aria-label={`Order ${p.name}`}>
          <div className={styles.buy}>
            <p className={styles.buyPrice}>{formatPrice(p.price)}</p>
            {p.inStock ? (
              <AddToCartForm productId={p.id} productName={p.name} />
            ) : (
              <p className="tv-alert tv-alert-info">
                Out of stock for now. <Link href="/contact?topic=order">Ask us</Link> when it will be back.
              </p>
            )}
            <ul className={aside.assurances}>
              {ASSURANCES.map((a) => (
                <li key={a}>
                  <IoCheckmarkCircleOutline aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className={`tv-container ${detail.related}`} aria-labelledby="more-products">
          <div className="tv-section-head">
            <h2 id="more-products" className="tv-section-title">
              You might also pack
            </h2>
            <Link href="/shop" className="tv-btn tv-btn-secondary tv-btn-sm">
              All products
            </Link>
          </div>
          <ul className={detail.relatedGrid}>
            {related.map((r) => (
              <li key={r.id}>
                <ProductCard product={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
