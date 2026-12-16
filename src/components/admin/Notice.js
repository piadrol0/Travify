const MESSAGES = {
  created: "Created successfully.",
  updated: "Changes saved.",
  deleted: "Deleted.",
  saved: "Changes saved.",
  denied: "That area is only available to administrators.",
};

/** Flash message driven by ?notice=… in the URL (set by redirects after Server Actions). */
export default function Notice({ notice }) {
  const text = MESSAGES[notice];
  if (!text) return null;
  const isError = notice === "denied";
  return (
    <div className={`tv-alert ${isError ? "tv-alert-error" : "tv-alert-success"}`} role="status" style={{ marginBottom: 16 }}>
      {text}
    </div>
  );
}
