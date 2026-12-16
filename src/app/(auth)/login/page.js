import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(typeof next === "string" ? next : "", "");
  const user = await getCurrentUser();
  if (user) redirect(nextPath || (isStaff(user) ? "/admin" : "/account"));

  const signupHref = nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup";
  return (
    <AuthCard
      title="Welcome back"
      footer={
        <>
          Need an account? Sign up <Link href={signupHref}>here</Link>
        </>
      }
    >
      <LoginForm next={nextPath} />
    </AuthCard>
  );
}
