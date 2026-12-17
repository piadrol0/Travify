"use client";

import Link from "next/link";
import { PiShoppingBagOpen } from "react-icons/pi";
import { useSession } from "./SessionProvider";
import styles from "./HeaderMenus.module.css";

/** Header link to the shop cart. Appears once something is in the cart. */
export default function CartLink({ className = "" }) {
  const { cartCount } = useSession();
  if (!cartCount) return null;
  return (
    <Link href="/cart" className={`${className} ${styles.bellButton}`} aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
      <PiShoppingBagOpen aria-hidden="true" />
      <span className={styles.badge} aria-hidden="true">
        {cartCount > 9 ? "9+" : cartCount}
      </span>
    </Link>
  );
}
