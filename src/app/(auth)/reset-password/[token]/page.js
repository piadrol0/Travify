import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import { findValidResetToken } from "@/lib/password-reset";

export const metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ params }) {
  const { token } = await params;
  const row = await findValidResetToken(token);

  if (!row) {
    return (
      <AuthShell
        title="This link has expired"
        subtitle="Reset links work once and expire after 24 hours. Request a new one and our team will send it to you."
        image="/images/destinations/lofoten.jpg"
      >
        <Link href="/forgot-password" className="tv-btn tv-btn-primary tv-btn-lg tv-btn-block">
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle={`For ${row.user.email}. You will be signed out on other devices.`}
      image="/images/destinations/lofoten.jpg"
      footer={
        <>
          Changed your mind? <Link href="/login">Back to sign in</Link>
        </>
      }
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
