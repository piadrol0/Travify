import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, TextField } from "@/components/action-form";
import { AuthPanel, SkipIfSignedIn } from "@/components/auth-panel";
import { AuthSwitch, NextField } from "@/components/next-field";
import { signUp } from "@/server/actions/account";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a Travify account to keep your bookings, orders and notifications in one place.",
};

export default function SignupPage() {
  return (
    <AuthPanel title="Create an account">
      <Suspense>
        <SkipIfSignedIn />
      </Suspense>
      <ActionForm
        action={signUp}
        submitLabel="Create account"
        pendingLabel="Creating account…"
        buttonClassName="btn btn-primary w-full"
      >
        <NextField />
        <TextField label="Full name" name="name" autoComplete="name" required />
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 10 characters."
          required
        />
      </ActionForm>
      <p className="mt-6">
        Already have an account? <AuthSwitch href="/login">Sign in</AuthSwitch>
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        See{" "}
        <Link href="/privacy" className="link">
          what we store and why
        </Link>
        .
      </p>
    </AuthPanel>
  );
}
