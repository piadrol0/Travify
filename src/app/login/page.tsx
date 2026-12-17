import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, TextField } from "@/components/action-form";
import { AuthPanel, SkipIfSignedIn } from "@/components/auth-panel";
import { AuthSwitch, NextField } from "@/components/next-field";
import { signIn } from "@/server/actions/account";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Travify to see your bookings, orders and notifications.",
};

export default function LoginPage() {
  return (
    <AuthPanel title="Sign in">
      <Suspense>
        <SkipIfSignedIn />
      </Suspense>
      <ActionForm
        action={signIn}
        submitLabel="Sign in"
        pendingLabel="Signing in…"
        buttonClassName="btn btn-primary w-full"
      >
        <NextField />
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
      </ActionForm>
      <p className="mt-6">
        Need an account? <AuthSwitch href="/signup">Sign up here</AuthSwitch>
      </p>
      <p className="mt-2">
        <Link href="/contact?topic=account" className="link">
          Forgot your password?
        </Link>
      </p>
    </AuthPanel>
  );
}
