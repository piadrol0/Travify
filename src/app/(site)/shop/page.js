import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import ProductCard from "@/components/shop/ProductCard";
import styles from "@/components/destinations/DestinationsListing.module.css";
import { getProducts } from "@/lib/data/public";
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS, productCategoryFromSlug } from "@/lib/constants";

export const metadata = {
  title: "Shop",
  description: "Travel gear chosen by the Travify team: cabin bags, dry bags, snorkel sets, sun hats and more. Order online and pay when we confirm.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const category = productCategoryFromSlug(typeof sp.category === "string" ? sp.category : "");
  const products = await getProducts({ category });

  return (
    <>
      <PageHero
        title="Travel shop"
        subtitle="The gear we pack ourselves. Order here and we confirm stock, delivery and payment with you before anything is charged."
        image="/images/blog/solo-hiker-alps.jpg"
        imageAlt="A hiker with a dark backpack looking over a forested lake"
        crumbs={[{ href: "/", label: "Home" }, { label: "Shop" }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <ul className={styles.quick} aria-label="Filter by category">
          <li>
            <Link href="/shop" className={styles.chip} aria-current={!category ? "true" : undefined}>
              Everything
            </Link>
          </li>
          {PRODUCT_CATEGORIES.map((c) => (
            <li key={c.value}>
              <Link href={`/shop?category=${c.slug}`} className={styles.chip} aria-current={category === c.value ? "true" : undefined}>
                {c.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.toolbar}>
          <p className={styles.count} role="status">
            {products.length} {products.length === 1 ? "product" : "products"}
            {category ? ` in ${PRODUCT_CATEGORY_LABELS[category].toLowerCase()}` : ""}
          </p>
          <Link href="/cart" className="tv-btn tv-btn-secondary tv-btn-sm">
            View cart
          </Link>
        </div>

        {products.length > 0 ? (
          <ul className={styles.grid}>
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} headingLevel={2} priority={i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h2>Nothing here yet</h2>
            <p>We are restocking this part of the shop. Have a look at everything else in the meantime.</p>
            <div className={styles.emptyActions}>
              <Link href="/shop" className="tv-btn tv-btn-primary">
                See all products
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
