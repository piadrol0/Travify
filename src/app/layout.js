import localFont from "next/font/local";
import "bootstrap/dist/css/bootstrap-reboot.min.css";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, getSiteUrl } from "@/lib/site";

const poppins = localFont({
  src: [
    { path: "../assets/fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../assets/fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../assets/fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

// Editorial serif, used only for long-form reading (stories, quotes).
const newsreader = localFont({
  src: [
    { path: "../assets/fonts/newsreader-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/newsreader-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../assets/fonts/newsreader-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10213d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${newsreader.variable}`}>
      <body>{children}</body>
    </html>
  );
}
