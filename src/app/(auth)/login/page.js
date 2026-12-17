import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next, reset } = await searchParams;
  const nextPath = safeNextPath(typeof next === "string" ? next : "", "");
  const user = await getCurrentUser();
  if (user) redirect(nextPath || (isStaff(user) ? "/admin" : "/account"));

  const signupHref = nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup";
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see your bookings and travel updates."
      footer={
        <>
          New to Travify? <Link href={signupHref}>Create an account</Link>
        </>
      }
    >
      {reset && (
        <div className="tv-alert tv-alert-success" role="status" style={{ marginBottom: 20 }}>
          Your password has been updated. Sign in with your new password.
        </div>
      )}
      <LoginForm next={nextPath} />
    </AuthShell>
  );
}
