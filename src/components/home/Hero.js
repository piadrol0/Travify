import Image from "next/image";
import Link from "next/link";
import hero from "@/assets/hero.jpg";
import HeaderBar from "@/components/site/HeaderBar";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Image
        src={hero}
        alt=""
        fill
        preload
        placeholder="blur"
        sizes="100vw"
        quality={75}
        className={styles.background}
      />
      <div className={styles.content}>
        <HeaderBar />
        <div className={styles.note}>
          <h1 id="hero-title" className={styles.title}>
            Explore The World With Travify
          </h1>
          <Link href="/destinations" className={`tv-btn tv-btn-outline-info ${styles.cta}`}>
            See More<span className="sr-only"> destinations</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
