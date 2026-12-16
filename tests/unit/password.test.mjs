import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../../src/lib/password.js";

test("hashes are salted and verifiable", async () => {
  const a = await hashPassword("correct horse 1");
  const b = await hashPassword("correct horse 1");
  assert.notEqual(a, b, "same password must produce different hashes");
  assert.match(a, /^scrypt\$32768\$8\$1\$/);
  assert.equal(await verifyPassword("correct horse 1", a), true);
  assert.equal(await verifyPassword("correct horse 2", a), false);
});

test("malformed hashes never verify", async () => {
  assert.equal(await verifyPassword("x", "plain-text"), false);
  assert.equal(await verifyPassword("x", ""), false);
  assert.equal(await verifyPassword(undefined, "scrypt$1$1$1$a$b"), false);
});
