"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap py-20 sm:py-28">
      <h1 className="text-title">This page didn&apos;t load</h1>
      <p className="mt-5 max-w-[55ch] text-xl text-ink-soft">
        Something went wrong on our side. Try again. If it keeps happening, contact us and say what you were doing.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/contact" className="btn btn-quiet">
          Contact us
        </Link>
      </div>
    </div>
  );
}
