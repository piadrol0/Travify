import "server-only";
import { io } from "next/cache";
import { toISO } from "@/lib/dates";

/** Today's date, worked out for each request instead of at build time. */
export async function getToday() {
  await io();
  return toISO(Date.now());
}
