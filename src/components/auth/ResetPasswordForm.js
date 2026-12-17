"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/app/actions/password-reset";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import PasswordInput from "./PasswordInput";
import styles from "./AuthForms.module.css";

export default function ResetPasswordForm({ token }) {
  const [state, formAction] = useActionState(resetPasswordAction.bind(null, token), null);
  const errors = state?.fieldErrors || {};
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <PasswordInput
        id="reset-password"
        name="password"
        label="New password"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={128}
        error={errors.password}
        hint="At least 10 characters, with a letter and a number."
      />
      <PasswordInput id="reset-confirm" name="confirmPassword" label="Confirm new password" autoComplete="new-password" required maxLength={128} error={errors.confirmPassword} />
      <SubmitButton className={`tv-btn tv-btn-primary tv-btn-lg tv-btn-block ${styles.submit}`} pendingText="Saving…">
        Save new password
      </SubmitButton>
    </form>
  );
}
