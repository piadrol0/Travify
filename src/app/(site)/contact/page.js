import Link from "next/link";
import { MdOutlineEmail, MdOutlineLocationOn, MdOutlinePhone } from "react-icons/md";
import PageHero from "@/components/site/PageHero";
import ContactForm from "@/components/site/ContactForm";
import styles from "@/components/site/Contact.module.css";
import { getSiteSettings } from "@/lib/data/public";
import { getCurrentUser } from "@/lib/session";
import { MESSAGE_TOPICS } from "@/lib/constants";

export const metadata = {
  title: "Contact us",
  description: "Questions about a trip, a booking or a shop order? Send the Travify team a message and we reply within one working day.",
  alternates: { canonical: "/contact" },
};

const SHORTCUTS = [
  { href: "/about#faq", label: "Answers to common questions" },
  { href: "/about#how-it-works", label: "How booking works" },
  { href: "/account", label: "Your bookings and orders" },
];

export default async function ContactPage({ searchParams }) {
  const sp = await searchParams;
  const [settings, user] = await Promise.all([getSiteSettings(), getCurrentUser()]);
  const topic = MESSAGE_TOPICS.some((t) => t.value === sp.topic) ? sp.topic : undefined;
  const reference = typeof sp.reference === "string" && /^(TRV|ORD)-[A-Z0-9]{6}$/i.test(sp.reference) ? sp.reference.toUpperCase() : undefined;
  const tel = settings.contactPhone.replace(/[^\d+]/g, "");

  return (
    <>
      <PageHero
        title="Contact us"
        subtitle="Questions about a trip, a booking or a shop order? Send us a message and a member of the team replies within one working day."
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
      />
      <div className={`tv-container ${styles.layout}`}>
        <section className={styles.formCard} aria-labelledby="contact-form-title">
          <h2 id="contact-form-title" className={styles.formTitle}>
            Send a message
          </h2>
          <ContactForm defaults={{ topic, reference, name: user?.name, email: user?.email }} />
        </section>

        <aside className={styles.side} aria-label="Other ways to reach us">
          <div className={styles.sideBlock}>
            <h2>Reach us directly</h2>
            <ul className={styles.channels}>
              <li>
                <MdOutlineEmail aria-hidden="true" />
                <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
              </li>
              <li>
                <MdOutlinePhone aria-hidden="true" />
                <a href={`tel:${tel}`}>{settings.contactPhone}</a>
              </li>
              <li>
                <MdOutlineLocationOn aria-hidden="true" />
                <span>{settings.contactAddress}</span>
              </li>
            </ul>
          </div>
          <div className={styles.sideBlock}>
            <h2>Before you write</h2>
            <ul className={styles.shortcuts}>
              {SHORTCUTS.map((s) => (
                <li key={s.href}>
                  <Link href={s.href}>{s.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
