"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { updateCartLineAction } from "@/app/actions/shop";
import { CART_MAX_QUANTITY } from "@/lib/constants";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./Shop.module.css";

function Busy() {
  const { pending } = useFormStatus();
  return pending ? <span className="tv-spinner" aria-hidden="true" /> : null;
}

/** Quantity picker (saves as soon as it changes) and a remove button for one cart line. */
export default function CartLineControls({ productId, productName, quantity }) {
  const formRef = useRef(null);
  const id = `qty-${productId}`;
  return (
    <div className={styles.lineControls}>
      <form ref={formRef} action={updateCartLineAction} className={styles.qtyForm}>
        <input type="hidden" name="productId" value={productId} />
        <label htmlFor={id}>
          Quantity<span className="sr-only"> of {productName}</span>
        </label>
        {/* Keyed by quantity: React resets the form after the action, so remount with the saved value. */}
        <select key={quantity} id={id} name="quantity" defaultValue={String(quantity)} className={formStyles.control} onChange={() => formRef.current?.requestSubmit()}>
          {Array.from({ length: CART_MAX_QUANTITY }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
        <noscript>
          <button type="submit" className={styles.textButton}>
            Update
          </button>
        </noscript>
        <Busy />
      </form>
      <form action={updateCartLineAction}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="quantity" value="0" />
        <button type="submit" className={styles.textButton}>
          Remove<span className="sr-only"> {productName}</span>
        </button>
      </form>
    </div>
  );
}
