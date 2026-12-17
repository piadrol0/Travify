"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Field() {
  const next = useSearchParams().get("next");
  return next ? <input type="hidden" name="next" value={next} /> : null;
}

/** Remembers where to go after signing in. The server checks that it is a page on this site. */
export function NextField() {
  return (
    <Suspense>
      <Field />
    </Suspense>
  );
}

type SwitchProps = { href: "/login" | "/signup"; children: string };

function Switch({ href, children }: SwitchProps) {
  const next = useSearchParams().get("next");
  return (
    <Link href={next ? `${href}?next=${encodeURIComponent(next)}` : href} className="link">
      {children}
    </Link>
  );
}

/** Links between sign-in and sign-up without losing the page someone came from. */
export function AuthSwitch(props: SwitchProps) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className="link">
          {props.children}
        </Link>
      }
    >
      <Switch {...props} />
    </Suspense>
  );
}
