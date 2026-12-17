import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import SignupForm from "@/components/auth/SignupForm";
import { getCurrentUser } from "@/lib/session";
import { safeNextPath } from "@/lib/safe-redirect";

export const metadata = { title: "Create an account", robots: { index: false } };

export default async function SignupPage({ searchParams }) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(typeof next === "string" ? next : "", "");
  if (await getCurrentUser()) redirect(nextPath || "/account");

  const loginHref = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login";
  return (
    <AuthShell
      title="Create your account"
      subtitle="Track every booking request and get status updates in one place."
      image="/images/destinations/geirangerfjord.jpg"
      footer={
        <>
          Already have an account? <Link href={loginHref}>Sign in</Link>
          <br />
          See what we store and why in our <Link href="/privacy">privacy notice</Link>.
        </>
      }
    >
      <SignupForm next={nextPath} />
    </AuthShell>
  );
}
