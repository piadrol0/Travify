import "server-only";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { cookieOptions } from "./auth";

const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const COOKIE = "travify_refs";

/** A short code people can read out loud, like T7KQ2M9XD. */
export const newReference = (prefix: "T" | "S") =>
  prefix + Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

export const newAccessKey = () => randomBytes(18).toString("base64url");

async function savedKeys(): Promise<[string, string][]> {
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  return raw
    .split("~")
    .filter(Boolean)
    .map((pair) => pair.split(".", 2) as [string, string]);
}

/** Lets this browser open a booking or order made without an account. */
export async function rememberReference(ref: string, key: string) {
  const others = (await savedKeys()).filter(([saved]) => saved !== ref).slice(0, 19);
  (await cookies()).set(COOKIE, [[ref, key], ...others].map((pair) => pair.join(".")).join("~"), cookieOptions);
}

export async function forgetReferences() {
  (await cookies()).delete(COOKIE);
}

export async function holdsKey(ref: string, key: string) {
  const saved = (await savedKeys()).find(([savedRef]) => savedRef === ref)?.[1];
  if (!saved) return false;
  const a = Buffer.from(saved);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}
