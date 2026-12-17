"use client";

import { useActionState, useState } from "react";
import { MdContentCopy, MdOutlineEmail } from "react-icons/md";
import SubmitButton from "@/components/ui/SubmitButton";
import { issueResetLinkAction } from "@/app/admin/_actions/users";
import { formatDateTime } from "@/lib/format";
import styles from "./Admin.module.css";

/** Issue a one-time password reset link. The link is shown only once. */
export default function ResetLinkPanel({ userId, disabled }) {
  const [state, formAction] = useActionState(issueResetLinkAction, null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(state.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Copy this link", state.url);
    }
  }

  if (state?.ok) {
    const subject = encodeURIComponent("Reset your Travify password");
    const body = encodeURIComponent(
      `Hello ${state.name},\n\nUse this link to choose a new password for your Travify account. It works once and expires on ${formatDateTime(state.expiresAt)}.\n\n${state.url}\n\nIf you didn't ask for this, you can ignore this email.\n\nThe Travify team`
    );
    return (
      <div className={styles.linkBox} role="status">
        <p style={{ margin: 0, fontSize: "0.9rem" }}>
          New link for <strong>{state.email}</strong>, valid until {formatDateTime(state.expiresAt)}. It is shown only once, so send it now.
        </p>
        <code>{state.url}</code>
        <div className={styles.linkActions}>
          <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={copy}>
            <MdContentCopy aria-hidden="true" /> {copied ? "Copied" : "Copy link"}
          </button>
          <a href={`mailto:${state.email}?subject=${subject}&body=${body}`} className="tv-btn tv-btn-primary tv-btn-sm">
            <MdOutlineEmail aria-hidden="true" /> Email link
          </a>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} style={{ display: "grid", gap: 12 }}>
      <input type="hidden" name="id" value={userId} />
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <SubmitButton className="tv-btn tv-btn-secondary" pendingText="Creating link…" disabled={disabled}>
        Create reset link
      </SubmitButton>
    </form>
  );
}
