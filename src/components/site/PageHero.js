import Image from "next/image";
import Link from "next/link";
import hero from "@/assets/hero.jpg";
import HeaderBar from "./HeaderBar";
import styles from "./PageHero.module.css";

/**
 * Compact banner for inner pages: same imagery and header as the home hero.
 * crumbs: [{ href, label }] rendered as breadcrumb navigation.
 */
export default function PageHero({ title, subtitle, image, imageAlt = "", crumbs = [], searchDefault = "", children }) {
  return (
    <section className={styles.hero}>
      {image ? (
        <Image src={image} alt={imageAlt} fill preload sizes="100vw" className={styles.bg} />
      ) : (
        <Image src={hero} alt="" fill preload placeholder="blur" sizes="100vw" className={styles.bg} />
      )}
      <div className={styles.content}>
        <HeaderBar searchDefault={searchDefault} />
        <div className={styles.text}>
          {crumbs.length > 0 && (
            <nav aria-label="Breadcrumb">
              <ol className={styles.crumbs}>
                {crumbs.map((c, i) => (
                  <li key={c.label}>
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
      </div>
    </section>
  );
}
