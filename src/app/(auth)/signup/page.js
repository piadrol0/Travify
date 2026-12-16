import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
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
    <AuthCard
      title="Create your account"
      footer={
        <>
          Already have an account? Sign in <Link href={loginHref}>here</Link>
        </>
      }
    >
      <SignupForm next={nextPath} />
    </AuthCard>
  );
}
