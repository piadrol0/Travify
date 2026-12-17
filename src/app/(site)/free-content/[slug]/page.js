import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/site/PageHero";
import Checklist from "@/components/content/Checklist";
import styles from "@/components/content/Content.module.css";
import { checklists, getChecklist } from "@/content/checklists";

export const dynamicParams = false;

export function generateStaticParams() {
  return checklists.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const c = getChecklist(slug);
  if (!c) return { title: "Checklist not found" };
  return { title: c.title, description: c.summary, alternates: { canonical: `/free-content/${c.slug}` } };
}

export default async function ChecklistPage({ params }) {
  const { slug } = await params;
  const c = getChecklist(slug);
  if (!c) notFound();
  const other = checklists.find((o) => o.slug !== c.slug);

  return (
    <>
      <PageHero
        title={c.title}
        subtitle={c.summary}
        image="/images/stays/surf-lodge-garden.jpg"
        crumbs={[{ href: "/", label: "Home" }, { href: "/free-content", label: "Free content" }, { label: c.title }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <Checklist list={c} />
        <p className={`${styles.more} tv-no-print`}>
          Your ticks are saved in this browser only. Next: the <Link href={`/free-content/${other.slug}`}>{other.title.toLowerCase()}</Link>, or{" "}
          <a href="/downloads/trip-budget.csv" download>
            download the trip budget spreadsheet
          </a>
          .
        </p>
      </div>
    </>
  );
}
