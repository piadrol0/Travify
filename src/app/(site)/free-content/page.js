import Link from "next/link";
import { PiDownloadSimple, PiListChecks } from "react-icons/pi";
import PageHero from "@/components/site/PageHero";
import styles from "@/components/content/Content.module.css";
import { BUDGET_SHEET, checklists } from "@/content/checklists";

export const metadata = {
  title: "Free travel checklists",
  description: "A packing checklist, a before-you-go checklist and a trip budget spreadsheet. Free, with no sign-up.",
  alternates: { canonical: "/free-content" },
};

export default function FreeContentPage() {
  return (
    <>
      <PageHero
        title="Free checklists"
        subtitle="Lists and a budget sheet you can use for any trip. No sign-up needed."
        image="/images/stays/surf-lodge-garden.jpg"
        imageAlt="A striped towel and a straw bag hanging on a fence next to a surfboard"
        crumbs={[{ href: "/", label: "Home" }, { label: "Free content" }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <ul className={`${styles.cards} ${styles.cards3}`}>
          {checklists.map((c) => (
            <li key={c.slug}>
              <article className={styles.card}>
                <PiListChecks aria-hidden="true" className={styles.cardIcon} />
                <h2 className={styles.cardTitle}>
                  <Link href={`/free-content/${c.slug}`} className={styles.cardLink}>
                    {c.title}
                  </Link>
                </h2>
                <p className={styles.cardText}>{c.summary}</p>
                <p className={styles.cardMeta}>
                  {c.groups.reduce((n, g) => n + g.items.length, 0)} items, printable
                </p>
              </article>
            </li>
          ))}
          <li>
            <article className={styles.card}>
              <PiDownloadSimple aria-hidden="true" className={styles.cardIcon} />
              <h2 className={styles.cardTitle}>
                <a href={BUDGET_SHEET.href} download className={styles.cardLink}>
                  {BUDGET_SHEET.title}
                </a>
              </h2>
              <p className={styles.cardText}>
                Planned and actual costs side by side, with totals that add up on their own. Opens in Excel, Numbers and Google Sheets.
              </p>
              <p className={styles.cardMeta}>CSV file, under 1 KB</p>
            </article>
          </li>
        </ul>
        <p className={styles.more}>
          Looking for step-by-step help? Try the <Link href="/tutorials">tutorials</Link> or the <Link href="/glossary">glossary</Link>.
        </p>
      </div>
    </>
  );
}
