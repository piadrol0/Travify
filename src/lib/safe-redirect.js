/**
 * Only allow same-site relative paths as post-login redirect targets
 * (prevents open redirects such as ?next=https://evil.example or //evil.example).
 */
export function safeNextPath(next, fallback = "/") {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\r\n]/.test(next)) return fallback;
  return next;
}
