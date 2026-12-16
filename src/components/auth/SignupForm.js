"use client";

import { useActionState } from "react";
import { signupAction } from "@/app/actions/auth";
import SubmitButton from "@/components/ui/SubmitButton";
import PasswordInput from "./PasswordInput";
import styles from "./AuthCard.module.css";

export default function SignupForm({ next }) {
  const [state, formAction] = useActionState(signupAction, null);
  const errors = state?.fieldErrors || {};
  const err = (name) =>
    errors[name] ? (
      <span id={`signup-${name}-error`} className={styles.error}>
        {errors[name]}
      </span>
    ) : null;
  const a11y = (name) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `signup-${name}-error` : undefined,
  });

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state?.error && (
        <div className={`tv-alert tv-alert-error ${styles.alert}`} role="alert">
          {state.error}
        </div>
      )}
      <input type="hidden" name="next" value={next || ""} />
      <label htmlFor="signup-name" className="sr-only">
        Full name
      </label>
      <input
        id="signup-name"
        name="name"
        placeholder="Full name"
        autoComplete="name"
        required
        maxLength={80}
        className={styles.input}
        defaultValue={state?.values?.name || ""}
        {...a11y("name")}
      />
      {err("name")}
      <label htmlFor="signup-email" className="sr-only">
        Email
      </label>
      <input
        id="signup-email"
        name="email"
        type="email"
        placeholder="Email"
        autoComplete="email"
        required
        maxLength={254}
        className={styles.input}
        defaultValue={state?.values?.email || ""}
        {...a11y("email")}
      />
      {err("email")}
      <PasswordInput
        id="signup-password"
        name="password"
        label="Password"
        placeholder="Password (10+ characters)"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={128}
        {...a11y("password")}
      />
      {err("password")}
      <PasswordInput
        id="signup-confirmPassword"
        name="confirmPassword"
        label="Confirm password"
        placeholder="Confirm password"
        autoComplete="new-password"
        required
        maxLength={128}
        {...a11y("confirmPassword")}
      />
      {err("confirmPassword")}
      <SubmitButton className={styles.button} pendingText="Creating account…">
        Create Account
      </SubmitButton>
    </form>
  );
}
