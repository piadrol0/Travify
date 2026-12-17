import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { MdOutlineEmail, MdOutlineLocationOn, MdOutlinePhone } from "react-icons/md";
import contactBg from "@/assets/contact-bg.webp";
import { getSiteSettings } from "@/lib/data/public";
import { CONTACT_COPY, FOOTER_COLUMNS, FOOTER_COPY, FOOTER_LEGAL } from "@/lib/site";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import styles from "./SiteFooter.module.css";

export default async function SiteFooter() {
  const settings = await getSiteSettings();
  const socials = [
    { url: settings.facebookUrl, label: "Facebook", Icon: FaFacebookF },
    { url: settings.twitterUrl, label: "X (Twitter)", Icon: FaXTwitter },
    { url: settings.instagramUrl, label: "Instagram", Icon: FaInstagram },
    { url: settings.linkedinUrl, label: "LinkedIn", Icon: FaLinkedinIn },
  ].filter((s) => s.url);
  const year = new Date().getUTCFullYear();
  const tel = settings.contactPhone.replace(/[^\d+]/g, "");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.contactAddress)}`;

  return (
    <>
      <section id="contact" className={`tv-container ${styles.contactWrap}`} aria-labelledby="contact-title">
        <div className={styles.contact}>
          <Image src={contactBg} alt="" fill placeholder="blur" sizes="(max-width: 1280px) 100vw, 1240px" className={styles.contactBg} />
          <div className={styles.contactBody}>
            <h2 id="contact-title" className={styles.contactTitle}>
              {CONTACT_COPY.titleLine1}
              <br />
              {CONTACT_COPY.titleLine2}
            </h2>
            <p className={styles.contactText}>{CONTACT_COPY.text}</p>
            <NewsletterForm />
            <ul className={styles.contactDirect} aria-label="Contact details">
              <li>
                <a href={`mailto:${settings.contactEmail}`}>
                  <MdOutlineEmail aria-hidden="true" />
                  {settings.contactEmail}
                </a>
              </li>
              <li>
                <a href={`tel:${tel}`}>
                  <MdOutlinePhone aria-hidden="true" />
                  {settings.contactPhone}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <footer className={`tv-container ${styles.footerWrap}`}>
        <div className={styles.footer}>
          <div className={styles.top}>
            <div className={styles.brand}>
              <Link href="/" className={styles.logo} aria-label="Travify home">
                <Logo />
              </Link>
              <p className={styles.headline}>
                {FOOTER_COPY.headline}
                <span> {FOOTER_COPY.subline}</span>
              </p>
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

            <nav className={styles.columns} aria-label="Footer">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.title} className={styles.column}>
                  <p className={styles.colTitle}>{col.title}</p>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className={styles.column}>
                <p className={styles.colTitle}>Contact</p>
                <address className={styles.address}>
                  <a href={`mailto:${settings.contactEmail}`}>
                    <MdOutlineEmail aria-hidden="true" /> {settings.contactEmail}
                  </a>
                  <a href={`tel:${tel}`}>
                    <MdOutlinePhone aria-hidden="true" /> {settings.contactPhone}
                  </a>
                  <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                    <MdOutlineLocationOn aria-hidden="true" /> {settings.contactAddress}
                  </a>
                </address>
              </div>
            </nav>
          </div>

          <div className={styles.bottom}>
            <div className={styles.meta}>
              <p>© {year} Travify. All rights reserved.</p>
              <p>
                <a href="https://ravand.dev" target="_blank" rel="noopener noreferrer" className={styles.credit}>
                  Designed &amp; Developed by Ravand<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
            <ul>
              {FOOTER_LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
              <li>
                <a href="#main">Back to top</a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
