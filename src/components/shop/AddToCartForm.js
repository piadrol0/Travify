"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { IoCheckmark } from "react-icons/io5";
import { addToCartAction } from "@/app/actions/shop";
import { useSession } from "@/components/site/SessionProvider";
import SubmitButton from "@/components/ui/SubmitButton";
import { CART_MAX_QUANTITY } from "@/lib/constants";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./Shop.module.css";

/**
 * Add a product to the cart. `compact` is the one-click button on product cards;
 * the full form on the product page also lets the visitor choose a quantity.
 */
export default function AddToCartForm({ productId, productName, compact = false }) {
  const [state, formAction] = useActionState(addToCartAction, null);
  const { refresh } = useSession();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!state?.ok) return undefined;
    refresh();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- brief "Added" confirmation on the button
    setAdded(true);
    const t = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(t);
  }, [state, refresh]);

  if (compact) {
    return (
      <form action={formAction} className={styles.quickAdd}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="quantity" value="1" />
        <SubmitButton className="tv-btn tv-btn-secondary tv-btn-sm" pendingText="Adding">
          {added ? (
            <>
              <IoCheckmark aria-hidden="true" /> Added
            </>
          ) : (
            "Add to cart"
          )}
          <span className="sr-only"> {productName}</span>
        </SubmitButton>
        <span className="sr-only" role="status">
          {state?.ok ? state.message : ""}
        </span>
        {state && !state.ok && (
          <span className={`tv-field-error ${styles.quickError}`} role="alert">
            {state.error}
          </span>
        )}
      </form>
    );
  }

  return (
    <form action={formAction} className={styles.addForm}>
      <input type="hidden" name="productId" value={productId} />
      <div className={styles.addRow}>
        <div className={formStyles.field}>
          <label htmlFor="add-quantity" className={formStyles.label}>
            Quantity
          </label>
          <select id="add-quantity" name="quantity" defaultValue="1" className={`${formStyles.control} ${styles.qtySelect}`}>
            {Array.from({ length: CART_MAX_QUANTITY }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </div>
        <SubmitButton className="tv-btn tv-btn-primary tv-btn-lg" pendingText="Adding">
          {added ? (
            <>
              <IoCheckmark aria-hidden="true" /> Added to cart
            </>
          ) : (
            "Add to cart"
          )}
        </SubmitButton>
      </div>
      <div role="status" aria-live="polite">
        {state?.ok && (
          <p className={`tv-alert tv-alert-success ${styles.addedNote}`}>
            <span>{state.message}</span>
            <Link href="/cart" className={styles.addedLink}>
              View cart and check out
            </Link>
          </p>
        )}
      </div>
      {state && !state.ok && (
        <p className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
