import { BOOKING_STATUSES, ORDER_STATUSES } from "./constants.js";
import { enumParam, str } from "./admin-query.js";

/** Prisma `where` for the admin bookings list and CSV export. */
export function bookingWhere(sp) {
  const q = str(sp.q);
  const status = enumParam(sp.status, BOOKING_STATUSES.map((s) => s.value));
  const where = {};
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { reference: { contains: q, mode: "insensitive" } },
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { itemTitle: { contains: q, mode: "insensitive" } },
    ];
  }
  return { where, q, status };
}

/** Prisma `where` for subscribers. */
export function subscriberWhere(sp) {
  const q = str(sp.q);
  return { where: q ? { email: { contains: q, mode: "insensitive" } } : {}, q };
}

/** RFC 4180 CSV with formula-injection protection for spreadsheet apps. */
export function toCsv(rows, columns) {
  const escape = (value) => {
    let s = value == null ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.map((c) => escape(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => escape(c.value(r))).join(",")).join("\r\n");
  return `${header}\r\n${body}${rows.length ? "\r\n" : ""}`;
}

/** Prisma `where` for shop orders (shared by the list page and the CSV export). */
export function orderWhere(sp) {
  const q = str(sp.q);
  const status = enumParam(sp.status, ORDER_STATUSES.map((s) => s.value));
  const where = {};
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { reference: { contains: q, mode: "insensitive" } },
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { items: { some: { name: { contains: q, mode: "insensitive" } } } },
    ];
  }
  return { where, q, status };
}

/** Prisma `where` for contact messages: state is "open", "handled" or empty for all. */
export function messageWhere(sp) {
  const q = str(sp.q);
  const state = ["open", "handled"].includes(sp.state) ? sp.state : "";
  const where = {};
  if (state === "open") where.handledAt = null;
  if (state === "handled") where.handledAt = { not: null };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { reference: { contains: q, mode: "insensitive" } },
      { body: { contains: q, mode: "insensitive" } },
    ];
  }
  return { where, q, state };
}
