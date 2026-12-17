import Link from "next/link";
import { IoCheckmarkCircleOutline } from "react-icons/io5";
import PageHero from "@/components/site/PageHero";
import ProductTile from "@/components/shop/ProductTile";
import CartLineControls from "@/components/shop/CartLineControls";
import CheckoutForm from "@/components/shop/CheckoutForm";
import CartSync from "@/components/shop/CartSync";
import listing from "@/components/destinations/DestinationsListing.module.css";
import styles from "@/components/shop/Shop.module.css";
import { getCart } from "@/lib/cart";
import { getCurrentUser } from "@/lib/session";
import { formatPrice } from "@/lib/format";

export const metadata = {
  title: "Your cart",
  description: "Check the items in your Travify cart and send your order request.",
  robots: { index: false },
};

const STEPS = [
  "Send your order request. Nothing is charged on the website.",
  "We confirm stock, delivery cost and payment by email within one working day.",
  "Your order ships once you have paid. Track its status from your account.",
];

export default async function CartPage() {
  const [cart, user] = await Promise.all([getCart(), getCurrentUser()]);

  return (
    <>
      <PageHero title="Your cart" crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: "Cart" }]} />
      <CartSync count={cart.count} />
      <div className="tv-container">
        {cart.unavailable > 0 && (
          <p className={`tv-alert tv-alert-info ${styles.cartNotice}`}>
            {cart.unavailable === 1 ? "One item in your cart is" : `${cart.unavailable} items in your cart are`} no longer available, so we left{" "}
            {cart.unavailable === 1 ? "it" : "them"} out.
          </p>
        )}
        {cart.items.length === 0 ? (
          <div className={`${listing.empty} ${styles.cartEmpty}`}>
            <h2>Your cart is empty</h2>
            <p>Add travel gear from the shop and it will wait here until you are ready to order.</p>
            <div className={listing.emptyActions}>
              <Link href="/shop" className="tv-btn tv-btn-primary">
                Go to the shop
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.cartLayout}>
            <section aria-labelledby="cart-items">
              <div className={styles.cartHead}>
                <h2 id="cart-items">
                  {cart.count} {cart.count === 1 ? "item" : "items"}
                </h2>
                <Link href="/shop">Continue shopping</Link>
              </div>
              <ul className={styles.lines}>
                {cart.items.map(({ product, quantity, lineTotal }) => (
                  <li key={product.id} className={styles.line}>
                    <ProductTile product={product} sizes="96px" className={styles.lineTile} />
                    <div>
                      <h3 className={styles.lineName}>
                        <Link href={`/shop/${product.slug}`}>{product.name}</Link>
                      </h3>
                      <p className={styles.lineMeta}>{formatPrice(product.price)} each</p>
                      <CartLineControls productId={product.id} productName={product.name} quantity={quantity} />
                    </div>
                    <p className={styles.lineTotal}>{formatPrice(lineTotal)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.summaryCard} aria-labelledby="checkout-title">
              <h2 id="checkout-title">Order request</h2>
              <dl className={styles.totals}>
                <div>
                  <dt>Items</dt>
                  <dd>{formatPrice(cart.subtotal)}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>Confirmed by email</dd>
                </div>
                <div className={styles.grand}>
                  <dt>Charged now</dt>
                  <dd>Nothing</dd>
                </div>
              </dl>
              <ul className={styles.howItWorks}>
                {STEPS.map((s) => (
                  <li key={s}>
                    <IoCheckmarkCircleOutline aria-hidden="true" />
                    {s}
                  </li>
                ))}
              </ul>
              <CheckoutForm subtotal={cart.subtotal} defaults={user ? { fullName: user.name, email: user.email } : {}} />
            </section>
          </div>
        )}
      </div>
    </>
  );
}
