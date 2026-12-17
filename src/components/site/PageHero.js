import Image from "next/image";
import Link from "next/link";
import hero from "@/assets/hero.jpg";
import styles from "./PageHero.module.css";

/**
 * Photographic banner that opens every inner page (the site header floats over it).
 * size: "md" for listings, "lg" for destination / stay / story pages.
 */
export default function PageHero({ title, subtitle, image, imageAlt = "", crumbs = [], size = "md", children }) {
  return (
    <section className={`${styles.hero} ${styles[size] || ""}`}>
      {image ? (
        <Image src={image} alt={imageAlt} fill preload sizes="100vw" className={styles.bg} />
      ) : (
        <Image src={hero} alt="" fill preload placeholder="blur" sizes="100vw" className={styles.bg} />
      )}
      <div className={`tv-container ${styles.content}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb">
            <ol className={styles.crumbs}>
              {crumbs.map((c, i) => (
                <li key={`${c.label}-${i}`}>
                  {c.href && i < crumbs.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
