"use client";

import { useEffect } from "react";

export default function AdminError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" style={{ padding: 32, borderRadius: 16, background: "#fff", border: "1px solid #f5c2c2" }}>
      <h1 style={{ fontSize: "1.4rem", margin: "0 0 8px" }}>Something went wrong</h1>
      <p style={{ color: "#6b7280" }}>
        The page could not be loaded.{error?.digest ? ` Reference: ${error.digest}` : ""}
      </p>
      <button type="button" className="tv-btn tv-btn-primary" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
