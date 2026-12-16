import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNextPath } from "../../src/lib/safe-redirect.js";
import { slugify } from "../../src/lib/slug.js";
import { toCsv } from "../../src/lib/admin-filters.js";
import { formatDate, formatDateTime, formatPrice, toParagraphs } from "../../src/lib/format.js";
import { generateBookingReference, sha256 } from "../../src/lib/tokens.js";
import { qs, sortParam } from "../../src/lib/admin-query.js";

test("safeNextPath only allows same-site relative paths", () => {
  assert.equal(safeNextPath("/admin/bookings"), "/admin/bookings");
  assert.equal(safeNextPath("https://evil.example"), "/");
  assert.equal(safeNextPath("//evil.example"), "/");
  assert.equal(safeNextPath("/\\evil.example"), "/");
  assert.equal(safeNextPath("/ok\r\nSet-Cookie: x"), "/");
  assert.equal(safeNextPath(undefined, "/account"), "/account");
});

test("slugify produces URL-safe slugs", () => {
  assert.equal(slugify("Hallstätter See & Co."), "hallstatter-see-co");
  assert.equal(slugify("  --Hello   World--  "), "hello-world");
  assert.equal(slugify(""), "");
});

test("CSV export escapes quotes and neutralises spreadsheet formulas", () => {
  const csv = toCsv([{ a: '=HYPERLINK("x")', b: 'Say "hi", ok' }], [
    { label: "A", value: (r) => r.a },
    { label: "B", value: (r) => r.b },
  ]);
  assert.equal(csv, 'A,B\r\n"\'=HYPERLINK(""x"")","Say ""hi"", ok"\r\n');
});

test("formatting is deterministic", () => {
  assert.equal(formatDate("2025-09-12T23:30:00Z"), "12 Sep 2025");
  assert.equal(formatDateTime("2025-02-01T07:05:00Z"), "1 Feb 2025, 07:05 UTC");
  assert.equal(formatPrice(1340), "$1,340");
  assert.deepEqual(toParagraphs("a\n\n  b  \n\n\n c"), ["a", "b", "c"]);
});

test("booking references and token hashes", () => {
  const ref = generateBookingReference();
  assert.match(ref, /^TRV-[2-9A-HJ-NP-Z]{6}$/);
  assert.equal(sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("admin list helpers", () => {
  const allowed = { name: (d) => [{ name: d }], created: (d) => [{ createdAt: d }] };
  assert.deepEqual(sortParam({ sort: "name", dir: "asc" }, allowed, "created").orderBy, [{ name: "asc" }]);
  assert.deepEqual(sortParam({ sort: "__proto__", dir: "x" }, allowed, "created").orderBy, [{ createdAt: "desc" }]);
  assert.equal(qs({ q: "a b", empty: "", page: 2 }), "?q=a+b&page=2");
});
