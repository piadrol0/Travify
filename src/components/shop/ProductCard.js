import Link from "next/link";
import ProductTile from "./ProductTile";
import AddToCartForm from "./AddToCartForm";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import cardStyles from "@/components/destinations/DestinationCard.module.css";
import styles from "./Shop.module.css";

/** Shop card: the whole card opens the product; the add button sits above that link. */
export default function ProductCard({ product, headingLevel = 3, priority = false }) {
  const p = product;
  const Heading = `h${headingLevel}`;
  return (
    <article className={`${cardStyles.card} ${styles.card}`}>
      <div className={cardStyles.media}>
        <ProductTile product={p} priority={priority} className={styles.cardTile} />
        <span className={cardStyles.tag}>{PRODUCT_CATEGORY_LABELS[p.category]}</span>
      </div>
      <div className={cardStyles.body}>
        <Heading className={cardStyles.title}>
          <Link href={`/shop/${p.slug}`} className={cardStyles.link}>
            {p.name}
          </Link>
        </Heading>
        <p className={cardStyles.summary}>{p.summary}</p>
        <div className={cardStyles.footer}>
          <p className={cardStyles.price}>
            <strong>{formatPrice(p.price)}</strong>
          </p>
          {p.inStock ? (
            <div className={cardStyles.book}>
              <AddToCartForm productId={p.id} productName={p.name} compact />
            </div>
          ) : (
            <p className={styles.soldOut}>Out of stock</p>
          )}
        </div>
      </div>
    </article>
  );
}
