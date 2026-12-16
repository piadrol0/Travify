"use client";

import { useActionState } from "react";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import { changePasswordAction, updateProfileAction } from "@/app/actions/account";

export function ProfileForm({ name, email }) {
  const [state, formAction] = useActionState(updateProfileAction, null);
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.ok && (
        <div className="tv-alert tv-alert-success" role="status">
          {state.message}
        </div>
      )}
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <Field label="Name" name="name" id="profile-name" required maxLength={80} defaultValue={name} autoComplete="name" error={state?.fieldErrors?.name} />
      <Field label="Email" name="email-display" id="profile-email" required defaultValue={email} readOnly disabled hint="Contact us to change the email on your account." />
      <div className={formStyles.actions}>
        <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, null);
  const e = state?.fieldErrors || {};
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.ok && (
        <div className="tv-alert tv-alert-success" role="status">
          {state.message}
        </div>
      )}
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </div>
      )}
      <Field label="Current password" name="currentPassword" id="pw-current" type="password" required autoComplete="current-password" maxLength={128} error={e.currentPassword} />
      <div className={formStyles.row}>
        <Field label="New password" name="newPassword" id="pw-new" type="password" required autoComplete="new-password" minLength={10} maxLength={128} error={e.newPassword} hint="At least 10 characters, with a letter and a number." />
        <Field label="Confirm new password" name="confirmPassword" id="pw-confirm" type="password" required autoComplete="new-password" maxLength={128} error={e.confirmPassword} />
      </div>
      <div className={formStyles.actions}>
        <SubmitButton pendingText="Updating…">Change password</SubmitButton>
      </div>
    </form>
  );
}
