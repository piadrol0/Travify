import Image from "next/image";
import Link from "next/link";
import { LANDSCAPE_LABELS } from "@/lib/constants";
import { ScrollRow } from "@/components/ui/PageDots";
import styles from "./LandscapeBrowse.module.css";

/** "Find your kind of place": one tile per landscape that currently has trips. */
export default function LandscapeBrowse({ landscapes }) {
  if (landscapes.length < 2) return null;
  return (
    <section className={`tv-section ${styles.section}`} aria-labelledby="landscapes-title">
      <div className="tv-container">
        <div className="tv-section-head">
          <div>
            <h2 id="landscapes-title" className="tv-section-title">
              Find your kind of place
            </h2>
            <p className="tv-section-lead">Lakes or fjords, cities or quiet islands — start with the landscape you are dreaming of.</p>
          </div>
        </div>
        <ScrollRow className={styles.grid} style={{ "--count": landscapes.length }} dotsLabel="Landscape pages">
          {landscapes.map((l) => (
            <li key={l.landscape}>
              <Link href={`/destinations?landscape=${l.landscape.toLowerCase()}`} className={styles.tile}>
                <Image src={l.image} alt="" fill sizes="(max-width: 640px) 60vw, (max-width: 1100px) 30vw, 300px" className={styles.img} />
                <span className={styles.label}>
                  <strong>{LANDSCAPE_LABELS[l.landscape]}</strong>
                  <span>
                    {l.count} {l.count === 1 ? "trip" : "trips"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ScrollRow>
      </div>
    </section>
  );
}
