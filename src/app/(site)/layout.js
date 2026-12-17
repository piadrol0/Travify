import { SessionProvider } from "@/components/site/SessionProvider";
import { BookingProvider } from "@/components/booking/BookingProvider";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

export default function SiteLayout({ children }) {
  return (
    <SessionProvider>
      <BookingProvider>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </BookingProvider>
    </SessionProvider>
  );
}
