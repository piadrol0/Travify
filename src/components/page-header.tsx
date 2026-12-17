import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="wrap pb-10 pt-12 sm:pb-12 sm:pt-20">
      <h1 className="max-w-[22ch] text-title">{title}</h1>
      {children && <div className="mt-5 max-w-[60ch] text-xl leading-relaxed text-ink-soft">{children}</div>}
    </div>
  );
}

/** Holds the place of content that is still on its way. */
export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="wrap min-h-[60vh] py-12">
      <p role="status" className="text-ink-soft">
        {label}
      </p>
    </div>
  );
}
