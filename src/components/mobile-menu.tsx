"use client";

import { useRef, type ReactNode } from "react";
import { PiList, PiX } from "react-icons/pi";

/** Uses the browser's popover, so Escape and tapping outside close it for free. */
export function MobileMenu({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const close = () => panel.current?.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget="menu"
        aria-label="Open menu"
        className="grid size-11 place-items-center rounded-full text-2xl hover:bg-shallows lg:hidden"
      >
        <PiList aria-hidden="true" />
      </button>
      <div
        ref={panel}
        id="menu"
        popover="auto"
        onClick={(event) => (event.target as HTMLElement).closest("a") && close()}
        onSubmit={close}
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(22rem,100vw)] max-w-none overflow-y-auto bg-white p-5 text-ink backdrop:bg-ink/50"
      >
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            popoverTarget="menu"
            popoverTargetAction="hide"
            aria-label="Close menu"
            className="grid size-11 place-items-center rounded-full text-2xl hover:bg-shallows"
          >
            <PiX aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
