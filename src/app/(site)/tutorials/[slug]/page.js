import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/site/PageHero";
import styles from "@/components/content/Content.module.css";
import { getTutorial, tutorials } from "@/content/tutorials";
import { getSiteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return tutorials.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const t = getTutorial(slug);
  if (!t) return { title: "Tutorial not found" };
  return { title: t.title, description: t.summary, alternates: { canonical: `/tutorials/${t.slug}` } };
}

export default async function TutorialPage({ params }) {
  const { slug } = await params;
  const t = getTutorial(slug);
  if (!t) notFound();
  const others = tutorials.filter((o) => o.slug !== t.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: t.title,
    description: t.summary,
    totalTime: `PT${t.minutes}M`,
    step: t.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.body, url: `${getSiteUrl()}/tutorials/${t.slug}#step-${i + 1}` })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        title={t.title}
        subtitle={t.summary}
        image="/images/blog/overwater-jetty.jpg"
        crumbs={[{ href: "/", label: "Home" }, { href: "/tutorials", label: "Tutorials" }, { label: t.title }]}
      />
      <div className={`tv-container ${styles.wrap} ${styles.narrow}`}>
        <ol className={styles.steps} aria-label="Steps">
          {t.steps.map((s, i) => (
            <li key={s.title} id={`step-${i + 1}`} className={styles.step}>
              <div>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className={styles.cta} aria-label="What next">
          <h2>Ready for the next step?</h2>
          <div className={styles.ctaActions}>
            <Link href={t.next.href} className="tv-btn tv-btn-white">
              {t.next.label}
            </Link>
            <Link href="/tutorials" className="tv-btn tv-btn-glass">
              All tutorials
            </Link>
          </div>
        </aside>

        <p className={styles.more}>
          More guides:{" "}
          {others.map((o, i) => (
            <span key={o.slug}>
              {i > 0 && (i === others.length - 1 ? " and " : ", ")}
              <Link href={`/tutorials/${o.slug}`}>{o.title.charAt(0).toLowerCase() + o.title.slice(1)}</Link>
            </span>
          ))}
          .
        </p>
      </div>
    </>
  );
}
