"use client";

import { useFormStatus } from "react-dom";

/** Submit button that shows a spinner and disables itself while its form is pending. */
export default function SubmitButton({ children, pendingText, className = "tv-btn tv-btn-primary", ...props }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending || props.disabled} aria-busy={pending} {...props}>
      {pending && <span className="tv-spinner" aria-hidden="true" />}
      {pending ? pendingText || children : children}
    </button>
  );
}
