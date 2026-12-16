import Image from "next/image";
import { AiFillSun } from "react-icons/ai";
import { FaCamera, FaStar, FaUser } from "react-icons/fa";
import adventures from "@/assets/adventures.jpg";
import { ADVENTURES } from "@/lib/site";
import styles from "./Adventures.module.css";

const ICONS = { sun: AiFillSun, user: FaUser, camera: FaCamera, star: FaStar };

export default function Adventures() {
  return (
    <section className={styles.contain} aria-labelledby="adventures-title">
      <div className={styles.left}>
        <h2 id="adventures-title" className={styles.heading}>
          {ADVENTURES.title}
        </h2>
        <p className={styles.intro}>{ADVENTURES.intro}</p>
        <ul className={styles.grid}>
          {ADVENTURES.features.map((f) => {
            const Icon = ICONS[f.icon];
            return (
              <li key={f.title} className={styles.feature}>
                <span className={styles.circle} aria-hidden="true">
                  <Icon />
                </span>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureText}>{f.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={styles.right}>
        <Image
          src={adventures}
          alt="Two boats moored by a small tropical island in a turquoise lagoon"
          fill
          placeholder="blur"
          sizes="(max-width: 1199px) 90vw, 42vw"
          className={styles.img}
        />
      </div>
    </section>
  );
}
