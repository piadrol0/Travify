"use client";

import { useEffect } from "react";
import { useSession } from "@/components/site/SessionProvider";

/**
 * Keeps the header cart badge in step with the cart the server just rendered.
 * `scrollTop` brings the page to the top after a redirect from a Server Action, which keeps the old scroll position.
 */
export default function CartSync({ count, scrollTop = false }) {
  const { status, cartCount, setCartCount } = useSession();
  useEffect(() => {
    if (status === "ready" && cartCount !== count) setCartCount(count);
  }, [status, cartCount, count, setCartCount]);
  useEffect(() => {
    if (scrollTop) window.scrollTo(0, 0);
  }, [scrollTop]);
  return null;
}
