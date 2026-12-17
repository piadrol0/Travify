import Image from "next/image";
import Link from "next/link";
import { IoArrowBack } from "react-icons/io5";
import Logo from "@/components/site/Logo";
import styles from "./AuthShell.module.css";

/** Split auth layout: photograph + brand on one side, the form on the other. */
export default function AuthShell({ title, subtitle, children, footer, image = "/images/destinations/oeschinen-lake.jpg" }) {
  return (
    <div className={styles.shell}>
      <aside className={styles.visual}>
        <Image src={image} alt="" fill preload sizes="(max-width: 900px) 100vw, 46vw" className={styles.img} />
        <Link href="/" className={styles.logo} aria-label="Travify home">
          <Logo />
        </Link>
        <p className={styles.tagline}>Hand-picked trips, confirmed by real people.</p>
      </aside>
      <main className={styles.panel} id="main">
        <Link href="/" className={styles.back}>
          <IoArrowBack aria-hidden="true" /> Back to Travify
        </Link>
        <div className={styles.form}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          <div className={styles.body}>{children}</div>
          {footer && <p className={styles.footer}>{footer}</p>}
        </div>
      </main>
    </div>
  );
}
