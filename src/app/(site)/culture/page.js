import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import listing from "@/components/destinations/DestinationsListing.module.css";
import styles from "@/components/content/Content.module.css";
import { cultureGuides } from "@/content/culture";
import { getPlacesInCountries } from "@/lib/data/public";

export const metadata = {
  title: "Culture notes",
  description: "How to say hello, what to expect at the table and the customs worth knowing in every country Travify travels to.",
  alternates: { canonical: "/culture" },
};

export default async function CulturePage() {
  const places = await getPlacesInCountries(cultureGuides.map((g) => g.country));

  return (
    <>
      <PageHero
        title="Culture notes"
        subtitle="How to say hello, what happens at the table, and the customs worth knowing before you arrive."
        image="/images/destinations/hallstatt.jpg"
        imageAlt="Hallstatt's lakeside houses and church below forested mountains"
        crumbs={[{ href: "/", label: "Home" }, { label: "Culture notes" }]}
      />
      <div className={`tv-container ${styles.wrap}`}>
        <p className={styles.intro}>
          Short notes from our team for every country we travel to. They won&apos;t cover everything, but they will help you start each day on the right foot.
        </p>
        <ul className={`${listing.quick} ${styles.jump}`} aria-label="Jump to a country">
          {cultureGuides.map((g) => (
            <li key={g.id}>
              <a href={`#${g.id}`} className={listing.chip}>
                {g.country}
              </a>
            </li>
          ))}
        </ul>

        <ul className={styles.countries}>
          {cultureGuides.map((g) => {
            const links = [...(places[g.country] || []), ...(g.reading || [])];
            return (
              <li key={g.id}>
                <article id={g.id} className={styles.country} aria-labelledby={`${g.id}-title`}>
                  <div>
                    <h2 id={`${g.id}-title`} className={styles.countryName}>
                      {g.country}
                    </h2>
                    <p className={styles.places}>{g.places}</p>
                    <div className={styles.phrase}>
                      <p className={styles.phraseText} lang={g.phrase.lang}>
                        {g.phrase.text}
                      </p>
                      <p className={styles.phraseMeaning}>{g.phrase.meaning}</p>
                    </div>
                  </div>
                  <div>
                    <dl className={styles.notes}>
                      <div>
                        <dt>Saying hello</dt>
                        <dd>{g.greeting}</dd>
                      </div>
                      <div>
                        <dt>At the table</dt>
                        <dd>{g.table}</dd>
                      </div>
                      <div>
                        <dt>Good to know</dt>
                        <dd>{g.goodToKnow}</dd>
                      </div>
                    </dl>
                    {links.length > 0 && (
                      <div className={styles.go}>
                        <h3 id={`${g.id}-go`} className={styles.goLabel}>
                          Go with Travify
                        </h3>
                        <ul className={styles.goList} aria-labelledby={`${g.id}-go`}>
                          {links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href}>{l.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <p className={styles.more}>
          Want to go deeper? Read <Link href="/blog/respectful-travel-local-customs">Respectful travel: local customs worth learning before you go</Link>, or look
          up a word in the <Link href="/glossary">travel glossary</Link>.
        </p>
      </div>
    </>
  );
}
