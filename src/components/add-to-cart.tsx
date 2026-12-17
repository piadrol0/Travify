"use client";

import Link from "next/link";
import { useActionState } from "react";
import { idle } from "@/lib/form-state";
import { addToCart } from "@/server/actions/shop";

export function AddToCart({ slug, name }: { slug: string; name: string }) {
  const [state, action, pending] = useActionState(addToCart, idle);
  return (
    <form action={action} className="relative z-10">
      <input type="hidden" name="product" value={slug} />
      <button
        type="submit"
        disabled={pending}
        aria-label={pending ? undefined : `Add to cart: ${name}`}
        className="btn btn-primary min-h-11 px-5"
      >
        {pending ? "Adding…" : "Add to cart"}
      </button>
      <p role="status" className={state.message ? "mt-2 text-sm font-semibold" : "sr-only"}>
        {state.message}{" "}
        {state.status === "success" && (
          <Link href="/cart" className="link">
            View cart
          </Link>
        )}
      </p>
    </form>
  );
}
