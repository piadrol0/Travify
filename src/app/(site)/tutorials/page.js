import Link from "next/link";
import { PiListNumbers } from "react-icons/pi";
import PageHero from "@/components/site/PageHero";
import styles from "@/components/content/Content.module.css";
import { tutorials } from "@/content/tutorials";

export const metadata = {
  title: "Tutorials",
  description: "Short step-by-step guides: booking a trip, ordering from the shop, planning a first solo trip and taking better beach photos.",
  alternates: { canonical: "/tutorials" },
};

export default function TutorialsPage() {
  return (
    <>
      <PageHero
        title="Tutorials"
        subtitle="Short, step-by-step guides for planning, booking and enjoying your trip."
        image="/images/blog/overwater-jetty.jpg"
        imageAlt="A wooden jetty leading to overwater villas across a turquoise lagoon"
        crumbs={[{ href: "/", label: "Home" }, { label: "Tutorials" }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <ul className={styles.cards}>
          {tutorials.map((t) => (
            <li key={t.slug}>
              <article className={styles.card}>
                <PiListNumbers aria-hidden="true" className={styles.cardIcon} />
                <h2 className={styles.cardTitle}>
                  <Link href={`/tutorials/${t.slug}`} className={styles.cardLink}>
                    {t.title}
                  </Link>
                </h2>
                <p className={styles.cardText}>{t.summary}</p>
                <p className={styles.cardMeta}>
                  {t.steps.length} steps, about {t.minutes} {t.minutes === 1 ? "minute" : "minutes"}
                </p>
              </article>
            </li>
          ))}
        </ul>
        <p className={styles.more}>
          Prefer a list you can tick off? See the <Link href="/free-content">free checklists</Link>.
        </p>
      </div>
    </>
  );
}
