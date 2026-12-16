import "server-only";
import { headers } from "next/headers";

/**
 * Best-effort client IP for rate limiting.
 * With TRUST_PROXY=true the left-most X-Forwarded-For entry (set by the trusted proxy) is used.
 * Otherwise the right-most entry is used, which is the address the Next.js server itself observed.
 */
export async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const list = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    if (list.length) return process.env.TRUST_PROXY === "true" ? list[0] : list[list.length - 1];
  }
  return h.get("x-real-ip") || "unknown";
}

export async function getUserAgent() {
  const h = await headers();
  return (h.get("user-agent") || "").slice(0, 255) || null;
}
