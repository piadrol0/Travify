"use client";

import { useEffect } from "react";
import Link from "next/link";
import StatusPage from "@/components/system/StatusPage";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      title="Something went wrong"
      message={
        error?.digest
          ? `An unexpected error occurred. Please try again. (Reference: ${error.digest})`
          : "An unexpected error occurred. Please try again."
      }
    >
      <button type="button" className="tv-btn tv-btn-outline-light" onClick={() => reset()}>
        Try again
      </button>
      <Link href="/" className="tv-btn tv-btn-outline-light">
        Back to home
      </Link>
    </StatusPage>
  );
}
