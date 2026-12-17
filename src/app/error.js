"use client";

import { useEffect } from "react";
import Link from "next/link";
import StatusPage from "@/components/system/StatusPage";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main">
      <StatusPage
        code="500"
        title="This page couldn't load"
        message="Something went wrong on our side while loading this page. Try again — if it keeps happening, contact us and quote the reference below."
        ticketTitle="Flight delayed"
        fields={[{ label: "Reference", value: error?.digest || "Not available" }]}
        actions={
          <>
            <button type="button" className="tv-btn tv-btn-primary" onClick={() => reset()}>
              Try again
            </button>
            <Link href="/" className="tv-btn tv-btn-secondary">
              Back to home
            </Link>
          </>
        }
      />
    </main>
  );
}
