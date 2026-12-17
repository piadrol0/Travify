"use client";

import { useActionState } from "react";
import { signupAction } from "@/app/actions/auth";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import PasswordInput from "./PasswordInput";
import styles from "./AuthForms.module.css";

export default function SignupForm({ next }) {
  const [state, formAction] = useActionState(signupAction, null);
  const errors = state?.fieldErrors || {};
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <input type="hidden" name="next" value={next || ""} />
      <Field id="signup-name" label="Full name" name="name" required autoComplete="name" maxLength={80} defaultValue={state?.values?.name || ""} error={errors.name} />
      <Field
        id="signup-email"
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        maxLength={254}
        defaultValue={state?.values?.email || ""}
        error={errors.email}
      />
      <PasswordInput
        id="signup-password"
        name="password"
        label="Password"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={128}
        error={errors.password}
        hint="At least 10 characters, with a letter and a number."
      />
      <PasswordInput
        id="signup-confirmPassword"
        name="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        required
        maxLength={128}
        error={errors.confirmPassword}
      />
      <SubmitButton className={`tv-btn tv-btn-primary tv-btn-lg tv-btn-block ${styles.submit}`} pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
