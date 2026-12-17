"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import PasswordInput from "./PasswordInput";
import styles from "./AuthForms.module.css";

export default function LoginForm({ next }) {
  const [state, formAction] = useActionState(loginAction, null);
  const errors = state?.fieldErrors || {};
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <input type="hidden" name="next" value={next || ""} />
      <Field
        id="login-email"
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
        id="login-password"
        name="password"
        label="Password"
        autoComplete="current-password"
        required
        maxLength={128}
        error={errors.password}
        labelAction={
          <Link href="/forgot-password" className={styles.labelLink}>
            Forgot password?
          </Link>
        }
      />
      <SubmitButton className={`tv-btn tv-btn-primary tv-btn-lg tv-btn-block ${styles.submit}`} pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
