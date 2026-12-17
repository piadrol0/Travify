"use client";

/** Last-resort error boundary (replaces the root layout, so it renders its own <html>). */
export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#10213d", color: "#fff" }}>
        <main style={{ maxWidth: 640, margin: "120px auto", padding: 32, background: "rgba(255,255,255,0.06)", borderRadius: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 40, margin: "0 0 16px" }}>Something went wrong</h1>
          <p style={{ color: "#b8c6d8" }}>
            The page could not be displayed.{error?.digest ? ` Reference: ${error.digest}` : ""}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginTop: 16, padding: "10px 20px", borderRadius: 12, border: "1px solid #fff", background: "transparent", color: "#fff", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
