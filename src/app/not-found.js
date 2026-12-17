import Link from "next/link";
import StatusPage from "@/components/system/StatusPage";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main">
      <StatusPage
        code="404"
        title="This page doesn't exist"
        message="The link may be outdated or mistyped, or the page has moved. Start again from the home page or explore our destinations."
        fields={[
          { label: "Gate", value: "Not found" },
          { label: "Status", value: "Departed" },
        ]}
        actions={
          <>
            <Link href="/" className="tv-btn tv-btn-primary">
              Back to home
            </Link>
            <Link href="/destinations" className="tv-btn tv-btn-secondary">
              Browse destinations
            </Link>
          </>
        }
      />
    </main>
  );
}
