import Image from "next/image";
import Link from "next/link";
import { AiOutlineSun } from "react-icons/ai";
import { IoCameraOutline, IoCompassOutline, IoStarOutline } from "react-icons/io5";
import adventures from "@/assets/adventures.jpg";
import { ADVENTURES } from "@/lib/site";
import styles from "./Adventures.module.css";

const ICONS = { sun: AiOutlineSun, user: IoCompassOutline, camera: IoCameraOutline, star: IoStarOutline };

export default function Adventures() {
  return (
    <section className={`tv-section ${styles.section}`} aria-labelledby="adventures-title">
      <div className={`tv-container ${styles.layout}`}>
        <div className={styles.copy}>
          <h2 id="adventures-title" className="tv-section-title">
            {ADVENTURES.title}
          </h2>
          <p className="tv-section-lead">{ADVENTURES.intro}</p>
          <ul className={styles.grid}>
            {ADVENTURES.features.map((f) => {
              const Icon = ICONS[f.icon];
              return (
                <li key={f.title} className={styles.feature}>
                  <span className={styles.icon} aria-hidden="true">
                    <Icon />
                  </span>
                  <h3 className={styles.featureTitle}>{f.title}</h3>
                  <p className={styles.featureText}>{f.text}</p>
                </li>
              );
            })}
          </ul>
          <Link href="/about#how-it-works" className="tv-btn tv-btn-secondary">
            How booking works
          </Link>
        </div>
        <div className={styles.picture}>
          <Image
            src={adventures}
            alt="Two boats moored by a small tropical island in a turquoise lagoon"
            fill
            placeholder="blur"
            sizes="(max-width: 960px) 92vw, 520px"
            className={styles.img}
          />
        </div>
      </div>
    </section>
  );
}
