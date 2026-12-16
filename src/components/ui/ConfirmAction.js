"use client";

import { useActionState, useEffect, useState } from "react";
import Modal from "./Modal";
import SubmitButton from "./SubmitButton";
import formStyles from "./Form.module.css";

/**
 * A button that asks for confirmation in a dialog, then submits a Server Action.
 * The action receives (prevState, formData) with the given hidden `fields` and must
 * return { ok: boolean, error?: string }.
 */
export default function ConfirmAction({
  action,
  fields = {},
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  triggerLabel,
  triggerClassName = "tv-btn tv-btn-outline",
  triggerAriaLabel,
  tone = "danger",
  children,
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the dialog once the action succeeded
    if (state?.ok) setOpen(false);
  }, [state]);

  return (
    <>
      <button type="button" className={triggerClassName} onClick={() => setOpen(true)} aria-label={triggerAriaLabel} aria-haspopup="dialog">
        {children || triggerLabel}
      </button>
      {open && (
        <Modal open={open} onClose={() => setOpen(false)} title={title} size="sm" labelledBy={`confirm-${Object.values(fields).join("-") || "x"}`}>
          <form action={formAction} className={formStyles.form}>
            {Object.entries(fields).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
            {message && <p style={{ margin: 0, color: "#444", lineHeight: 1.6 }}>{message}</p>}
            {state?.error && (
              <div className="tv-alert tv-alert-error" role="alert">
                {state.error}
              </div>
            )}
            <div className={formStyles.actions}>
              <button type="button" className="tv-btn tv-btn-outline" onClick={() => setOpen(false)}>
                Keep it
              </button>
              <SubmitButton className={`tv-btn ${tone === "danger" ? "tv-btn-danger" : "tv-btn-primary"}`} pendingText="Working…">
                {confirmLabel}
              </SubmitButton>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
