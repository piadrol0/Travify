import PageHero from "@/components/site/PageHero";
import { FONT_CREDITS, PHOTO_CREDITS } from "@/lib/credits";
import styles from "./credits.module.css";

export const metadata = {
  title: "Photo credits",
  description: "Credits for the photography and typefaces used on the Travify website.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  return (
    <>
      <PageHero title="Photo credits" subtitle="The people and projects behind the imagery and typefaces on this site." crumbs={[{ href: "/", label: "Home" }, { label: "Photo credits" }]} />
      <div className={`tv-container ${styles.wrap}`}>
        {PHOTO_CREDITS.map((group) => (
          <section key={group.id} className={styles.section} aria-labelledby={`credits-${group.id}`}>
            <h2 id={`credits-${group.id}`}>{group.group}</h2>
            {group.note && <p className={styles.note}>{group.note}</p>}
            <ul className={styles.list}>
              {group.items.map((item) =>
                typeof item === "string" ? (
                  <li key={item}>{item}</li>
                ) : (
                  <li key={item.title} className={item.license ? styles.stacked : undefined}>
                    <span>{item.title}</span>
                    <span className={styles.by}>
                      Photo by {item.author}
                      {item.source && (
                        <>
                          {" "}
                          on{" "}
                          <a href={item.url} target="_blank" rel="noopener noreferrer">
                            {item.source}
                          </a>
                        </>
                      )}
                      {item.license && (
                        <>
                          ,{" "}
                          <a href={item.licenseUrl} target="_blank" rel="license noopener noreferrer">
                            {item.license}
                          </a>
                        </>
                      )}
                    </span>
                  </li>
                )
              )}
            </ul>
          </section>
        ))}
        <section className={styles.section} aria-labelledby="fonts-title">
          <h2 id="fonts-title">Typefaces</h2>
          <ul className={styles.list}>
            {FONT_CREDITS.map((f) => (
              <li key={f.name}>
                <span>{f.name}</span>
                <span className={styles.by}>
                  by {f.by}, {f.license}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
