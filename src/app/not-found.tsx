import type { Metadata } from "next";
import Link from "next/link";
import { TripFinder } from "@/components/trip-finder";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap py-20 sm:py-28">
      <h1 className="text-title">This page isn&apos;t on the map</h1>
      <p className="mt-5 max-w-[55ch] text-xl text-ink-soft">
        The link may be old, or the address may have a typo. Search for a place below, or go back to the start.
      </p>
      <div className="mt-10">
        <TripFinder />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-quiet">
          Back to home
        </Link>
        <Link href="/contact" className="btn btn-quiet">
          Contact us
        </Link>
      </div>
    </div>
  );
}
