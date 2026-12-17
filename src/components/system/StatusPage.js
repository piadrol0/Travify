import Link from "next/link";
import Logo from "@/components/site/Logo";
import Ticket from "@/components/ui/Ticket";
import styles from "./StatusPage.module.css";

const LINKS = [
  { href: "/destinations", label: "Destinations" },
  { href: "/stays", label: "Stays" },
  { href: "/blog", label: "Travel stories" },
  { href: "/about#faq", label: "Help & FAQ" },
];

/**
 * Full-screen status page (404 / errors) styled as a boarding pass.
 * code: short code shown on the ticket, e.g. "404".
 */
export default function StatusPage({ code, title, message, ticketTitle = "Destination unknown", fields = [], actions, showBrand = true, children }) {
  return (
    <section className={styles.page} aria-labelledby="status-title">
      <svg className={styles.route} viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 360 C 260 60, 820 20, 1220 210" />
      </svg>
      {showBrand && (
        <div className={`tv-container ${styles.brandBar}`}>
          <Link href="/" className={styles.brand} aria-label="Travify home">
            <Logo />
          </Link>
        </div>
      )}
      <div className={`tv-container ${styles.inner}`}>
        <p className={styles.code}>Error {code}</p>
        <h1 id="status-title" className={styles.title}>
          {title}
        </h1>
        <p className={styles.message}>{message}</p>
        <Ticket
          className={styles.ticket}
          headerRight="Boarding pass"
          title={ticketTitle}
          fields={[{ label: "Flight", value: `TV${code}` }, ...fields]}
          stub={<div className={styles.actions}>{actions}</div>}
        />
        {children}
        <nav aria-label="Popular pages" className={styles.links}>
          <p>Popular pages</p>
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
