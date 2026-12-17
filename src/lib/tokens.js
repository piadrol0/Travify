import { createHash, randomBytes, randomInt } from "node:crypto";

export function generateToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

// No 0/O/1/I to keep references easy to read over the phone.
const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function generateReference(prefix) {
  let ref = "";
  for (let i = 0; i < 6; i++) ref += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `${prefix}-${ref}`;
}

export function generateBookingReference() {
  return generateReference("TRV");
}

/** Shop orders use their own prefix so staff can tell them apart from bookings. */
export function generateOrderReference() {
  return generateReference("ORD");
}
