// Helpers to read list parameters (search, filters, sort, pagination) from admin URLs.

export const PAGE_SIZE = 20;

export function str(v, max = 100) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function pageParam(v) {
  return Math.max(1, Number.parseInt(str(v), 10) || 1);
}

/**
 * Validate the sort column against an allow-list and build a Prisma orderBy.
 * @param {object} sp searchParams
 * @param {Record<string, (dir: 'asc'|'desc') => object>} allowed
 * @param {string} defaultKey
 * @param {'asc'|'desc'} defaultDir
 */
export function sortParam(sp, allowed, defaultKey, defaultDir = "desc") {
  const key = Object.hasOwn(allowed, sp.sort) ? sp.sort : defaultKey;
  const dir = sp.dir === "asc" || sp.dir === "desc" ? sp.dir : defaultDir;
  return { key, dir, orderBy: allowed[key](dir) };
}

export function enumParam(v, values) {
  const s = str(v).toUpperCase();
  return values.includes(s) ? s : null;
}

export function boolParam(v) {
  if (v === "yes" || v === "true") return true;
  if (v === "no" || v === "false") return false;
  return null;
}

/** Build a query string from an object, skipping empty values. */
export function qs(params) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}
