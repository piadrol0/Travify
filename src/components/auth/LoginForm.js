"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import SubmitButton from "@/components/ui/SubmitButton";
import PasswordInput from "./PasswordInput";
import styles from "./AuthCard.module.css";

export default function LoginForm({ next }) {
  const [state, formAction] = useActionState(loginAction, null);
  const errors = state?.fieldErrors || {};
  return (
    <form action={formAction} className={styles.form} noValidate>
      {state?.error && (
        <div className={`tv-alert tv-alert-error ${styles.alert}`} role="alert">
          {state.error}
        </div>
      )}
      <input type="hidden" name="next" value={next || ""} />
      <label htmlFor="login-email" className="sr-only">
        Email
      </label>
      <input
        id="login-email"
        name="email"
        type="email"
        placeholder="Email"
        autoComplete="email"
        required
        maxLength={254}
        className={styles.input}
        defaultValue={state?.values?.email || ""}
        aria-invalid={errors.email ? true : undefined}
        aria-describedby={errors.email ? "login-email-error" : undefined}
      />
      {errors.email && (
        <span id="login-email-error" className={styles.error}>
          {errors.email}
        </span>
      )}
      <PasswordInput
        id="login-password"
        name="password"
        label="Password"
        placeholder="Password"
        autoComplete="current-password"
        required
        maxLength={128}
        aria-invalid={errors.password ? true : undefined}
      />
      {errors.password && <span className={styles.error}>{errors.password}</span>}
      <SubmitButton className={styles.button} pendingText="Signing in…">
        Sign In
      </SubmitButton>
    </form>
  );
}
