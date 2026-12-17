import { describeMonths, monthNames } from "@/lib/dates";

/** Twelve months at a glance, with the best ones filled in. */
export function SeasonStrip({ months, size = "small" }: { months: number[]; size?: "small" | "large" }) {
  const large = size === "large";
  return (
    <div role="img" aria-label={`Best months: ${describeMonths(months)}`} className="flex gap-0.5">
      {monthNames.map((name, index) => {
        const good = months.includes(index + 1);
        return (
          <span
            key={name}
            className={`flex-1 rounded-sm text-center font-semibold leading-none ${
              large ? "py-2.5 text-sm sm:text-base" : "py-1.5 text-xs"
            } ${good ? "bg-lagoon text-white" : "bg-foam text-ink-soft"}`}
          >
            {large ? (
              <>
                <span className="sm:hidden">{name[0]}</span>
                <span className="hidden sm:inline">{name.slice(0, 3)}</span>
              </>
            ) : (
              name[0]
            )}
          </span>
        );
      })}
    </div>
  );
}
