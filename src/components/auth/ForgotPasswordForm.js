"use client";

import { useActionState } from "react";
import Link from "next/link";
import { IoMailOpenOutline } from "react-icons/io5";
import { requestPasswordResetAction } from "@/app/actions/password-reset";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./AuthForms.module.css";

export default function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestPasswordResetAction, null);
  if (state?.ok) {
    return (
      <div className={styles.success} role="status">
        <IoMailOpenOutline aria-hidden="true" style={{ fontSize: 32 }} />
        <p>{state.message}</p>
        <Link href="/login" className="tv-btn tv-btn-secondary">
          Back to sign in
        </Link>
      </div>
    );
  }
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <Field
        id="forgot-email"
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        maxLength={254}
        defaultValue={state?.values?.email || ""}
        error={state?.fieldErrors?.email}
        hint="Use the email address you signed up with."
      />
      <SubmitButton className={`tv-btn tv-btn-primary tv-btn-lg tv-btn-block ${styles.submit}`} pendingText="Sending…">
        Request a reset link
      </SubmitButton>
    </form>
  );
}
