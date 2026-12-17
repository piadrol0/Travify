import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bookingSchema,
  destinationSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  settingsSchema,
  signupSchema,
  staySchema,
  testimonialSchema,
  todayUtc,
} from "../../src/lib/validation.js";

const future = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

test("login normalises email", () => {
  const r = loginSchema.safeParse({ email: "  USER@Example.COM ", password: "x" });
  assert.equal(r.success, true);
  assert.equal(r.data.email, "user@example.com");
});

test("signup requires matching, reasonably strong passwords", () => {
  const ok = signupSchema.safeParse({ name: "Ana", email: "a@b.co", password: "abcdefghi1", confirmPassword: "abcdefghi1" });
  assert.equal(ok.success, true);
  const weak = signupSchema.safeParse({ name: "Ana", email: "a@b.co", password: "abcdefghij", confirmPassword: "abcdefghij" });
  assert.equal(weak.success, false);
  const mismatch = signupSchema.safeParse({ name: "Ana", email: "a@b.co", password: "abcdefghi1", confirmPassword: "abcdefghi2" });
  assert.deepEqual(mismatch.error.issues.map((i) => i.path[0]), ["confirmPassword"]);
});

test("booking validates dates, guests and stay nights", () => {
  const base = { kind: "destination", itemId: "abc", fullName: "Jo Doe", email: "jo@example.com", travelDate: future(10), guests: "2" };
  assert.equal(bookingSchema.safeParse(base).success, true);
  assert.equal(bookingSchema.safeParse({ ...base, travelDate: "2000-01-01" }).success, false);
  assert.equal(bookingSchema.safeParse({ ...base, travelDate: future(365 * 3) }).success, false);
  assert.equal(bookingSchema.safeParse({ ...base, guests: "0" }).success, false);
  assert.equal(bookingSchema.safeParse({ ...base, guests: "21" }).success, false);
  assert.equal(bookingSchema.safeParse({ ...base, phone: "<script>" }).success, false);
  const stay = bookingSchema.safeParse({ ...base, kind: "stay" });
  assert.equal(stay.success, false);
  assert.equal(stay.error.issues[0].path[0], "nights");
  assert.equal(bookingSchema.safeParse({ ...base, kind: "stay", nights: "3" }).success, true);
  assert.equal(bookingSchema.safeParse({ ...base, travelDate: todayUtc() }).success, true);
});

test("destination form coerces numbers and checkboxes, rejects bad slugs", () => {
  const values = {
    title: "Somewhere",
    location: "Town",
    country: "Land",
    landscape: "BEACH",
    summary: "A summary long enough.",
    description: "A description that is long enough to pass.",
    priceFrom: "120",
    featured: "on",
  };
  const r = destinationSchema.safeParse(values);
  assert.equal(r.success, true);
  assert.equal(r.data.priceFrom, 120);
  assert.equal(r.data.featured, true);
  assert.equal(r.data.published, false);
  assert.equal(destinationSchema.safeParse({ ...values, slug: "Bad Slug!" }).success, false);
  assert.equal(destinationSchema.safeParse({ ...values, landscape: "MOON" }).success, false);
});

test("settings only accept https social URLs", () => {
  const base = { contactEmail: "a@b.co", contactPhone: "123", contactAddress: "Somewhere" };
  assert.equal(settingsSchema.safeParse({ ...base, instagramUrl: "https://instagram.com/x" }).success, true);
  assert.equal(settingsSchema.safeParse({ ...base, instagramUrl: "javascript:alert(1)" }).success, false);
  assert.equal(settingsSchema.safeParse({ ...base, instagramUrl: "http://instagram.com/x" }).success, false);
  assert.equal(settingsSchema.safeParse({ ...base, instagramUrl: "" }).data.instagramUrl, undefined);
});

test("testimonial ratings use half-star steps", () => {
  const base = { quote: "A great quote here", author: "Someone" };
  assert.equal(testimonialSchema.safeParse({ ...base, rating: "4.5" }).success, true);
  assert.equal(testimonialSchema.safeParse({ ...base, rating: "4.3" }).success, false);
  assert.equal(testimonialSchema.safeParse({ ...base, rating: "6" }).success, false);
});

test("empty and malformed emails get distinct messages", () => {
  const empty = forgotPasswordSchema.safeParse({ email: "  " });
  assert.equal(empty.error.issues[0].message, "Email is required.");
  const bad = forgotPasswordSchema.safeParse({ email: "not-an-email" });
  assert.equal(bad.error.issues[0].message, "Enter a valid email address.");
  assert.equal(forgotPasswordSchema.parse({ email: " Ana@Example.COM " }).email, "ana@example.com");
});

test("reset passwords follow the sign-up rules and must match", () => {
  assert.equal(resetPasswordSchema.safeParse({ password: "Recovered2026", confirmPassword: "Recovered2026" }).success, true);
  const short = resetPasswordSchema.safeParse({ password: "short1", confirmPassword: "short1" });
  assert.match(short.error.issues[0].message, /at least 10 characters/);
  const mismatch = resetPasswordSchema.safeParse({ password: "Recovered2026", confirmPassword: "Recovered2027" });
  assert.equal(mismatch.error.issues[0].message, "Passwords do not match.");
  assert.deepEqual(mismatch.error.issues[0].path, ["confirmPassword"]);
});

test("one-per-line fields become trimmed lists with limits", () => {
  const stay = {
    code: "012",
    name: "Harbour Loft",
    location: "Bergen, Norway",
    description: "A bright loft above the old harbour.",
    amenities: "  Harbour view \r\n\r\nFast Wi-Fi\n",
    maxGuests: "4",
    image: "/images/stays/hotel-senggigi.jpg",
  };
  const parsed = staySchema.parse(stay);
  assert.deepEqual(parsed.amenities, ["Harbour view", "Fast Wi-Fi"]);
  assert.equal(parsed.maxGuests, 4);
  assert.deepEqual(staySchema.parse({ ...stay, amenities: "" }).amenities, []);

  const tooMany = staySchema.safeParse({ ...stay, amenities: Array.from({ length: 17 }, (_, i) => `Item ${i}`).join("\n") });
  assert.equal(tooMany.success, false);
  const tooLong = staySchema.safeParse({ ...stay, amenities: "x".repeat(61) });
  assert.equal(tooLong.success, false);
  assert.equal(staySchema.safeParse({ ...stay, maxGuests: "0" }).success, false);
});
