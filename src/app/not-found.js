import StatusPage from "@/components/system/StatusPage";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return <StatusPage title="404 Not Found" message="The page you're looking for doesn't exist or may have moved." />;
}
