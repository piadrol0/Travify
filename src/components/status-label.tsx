const styles: Record<string, string> = {
  requested: "bg-buoy text-ink",
  received: "bg-buoy text-ink",
  confirmed: "bg-lagoon text-white",
  completed: "bg-lagoon text-white",
  declined: "bg-sand text-ink",
  cancelled: "bg-sand text-ink",
};

const names: Record<string, string> = {
  requested: "Waiting for confirmation",
  received: "Received",
  confirmed: "Confirmed",
  completed: "Completed",
  declined: "Not available",
  cancelled: "Cancelled",
};

export function StatusLabel({ status }: { status: string }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold leading-snug ${styles[status]}`}>
      {names[status]}
    </span>
  );
}
