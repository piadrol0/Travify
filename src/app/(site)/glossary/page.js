import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import GlossarySearch from "@/components/content/GlossarySearch";
import styles from "@/components/content/Content.module.css";
import { glossary } from "@/content/glossary";

export const metadata = {
  title: "Travel glossary",
  description: "Plain-English explanations of the travel words you meet when planning a trip, from codeshare to shoulder season.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  return (
    <>
      <PageHero
        title="Travel glossary"
        subtitle="The words you meet when planning a trip, explained in a sentence or two."
        image="/images/destinations/golden-coast.jpg"
        imageAlt="Waves rolling onto a golden sandy beach, seen from above"
        crumbs={[{ href: "/", label: "Home" }, { label: "Glossary" }]}
      />
      <div className={`tv-container ${styles.wrap} ${styles.narrow}`}>
        <GlossarySearch entries={glossary} />
        <p className={styles.more}>
          Missing a word? <Link href="/contact">Ask us</Link> and we will add it. For country customs, see the <Link href="/culture">culture notes</Link>.
        </p>
      </div>
    </>
  );
}
