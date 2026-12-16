import Image from "next/image";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import contactBg from "@/assets/contact-bg.webp";
import { getSiteSettings } from "@/lib/data/public";
import { CONTACT_COPY, FOOTER_COLUMNS, FOOTER_COPY } from "@/lib/site";
import NewsletterForm from "./NewsletterForm";
import styles from "./SiteFooter.module.css";

export default async function SiteFooter() {
  const settings = await getSiteSettings();
  const socials = [
    { url: settings.facebookUrl, label: "Facebook", Icon: FaFacebook },
    { url: settings.twitterUrl, label: "X (Twitter)", Icon: FaXTwitter },
    { url: settings.instagramUrl, label: "Instagram", Icon: FaInstagram },
    { url: settings.linkedinUrl, label: "LinkedIn", Icon: FaLinkedin },
  ].filter((s) => s.url);
  const year = new Date().getUTCFullYear();
  const tel = settings.contactPhone.replace(/[^\d+]/g, "");

  return (
    <>
      <section id="contact" className={styles.about} aria-labelledby="contact-title">
        <Image src={contactBg} alt="" fill placeholder="blur" sizes="(max-width: 576px) 100vw, 75vw" className={styles.aboutBg} />
        <h2 id="contact-title" className={styles.aboutTitle}>
          <span>{CONTACT_COPY.titleLine1}</span>
          <span>{CONTACT_COPY.titleLine2}</span>
        </h2>
        <p className={styles.aboutText}>{CONTACT_COPY.text}</p>
        <NewsletterForm />
      </section>

      <footer className={styles.footer}>
        <div className={styles.lefttt}>
          <p className={styles.part1}>Copyright {year}</p>
          <div className={styles.part2}>
            <Image src="/images/blog/zanzibar-shore.jpg" alt="" fill sizes="(max-width: 576px) 90vw, 20vw" className={styles.cover} />
          </div>
          {socials.length > 0 && (
            <ul className={styles.social} aria-label="Travify on social media">
              {socials.map(({ url, label, Icon }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Icon aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={styles.righttt}>
          <p className={styles.p1}>
            {FOOTER_COPY.headline} <span>{FOOTER_COPY.subline}</span>
          </p>
          <address className={styles.p2}>
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
            <a href={`tel:${tel}`}>{settings.contactPhone}</a>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.contactAddress)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {settings.contactAddress}
            </a>
          </address>
          <nav className={styles.p3} aria-label="Footer">
            {FOOTER_COLUMNS.map((col) => (
              <ul key={col.title} className={styles.footerul}>
                <li className={styles.colTitle}>{col.title}</li>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
