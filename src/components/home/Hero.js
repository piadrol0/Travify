import Image from "next/image";
import Link from "next/link";
import hero from "@/assets/hero.jpg";
import TripFinder from "./TripFinder";
import styles from "./Hero.module.css";

export default function Hero({ destinationCount }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Image src={hero} alt="" fill preload placeholder="blur" sizes="100vw" quality={75} className={styles.background} />
      <div className={`tv-container ${styles.content}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            Explore the world with Travify
          </h1>
          <p className={styles.lead}>
            Hand-picked destinations, beautiful stays and local guides — planned with care and confirmed by real people.
          </p>
          <div className={styles.ctas}>
            <Link href="/destinations" className="tv-btn tv-btn-white tv-btn-lg">
              Explore {destinationCount ? `${destinationCount} destinations` : "destinations"}
            </Link>
            <Link href="/stays" className="tv-btn tv-btn-glass tv-btn-lg">
              Browse stays
            </Link>
          </div>
        </div>
        <TripFinder className={styles.finder} />
      </div>
    </section>
  );
}
