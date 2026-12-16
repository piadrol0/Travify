import Image from "next/image";
import Link from "next/link";
import avatar from "@/assets/avatar.png";
import styles from "./AuthCard.module.css";

export default function AuthCard({ title, children, footer }) {
  return (
    <section className={styles.page}>
      <div className={styles.background} aria-hidden="true" />
      <div className={styles.card}>
        <Image src={avatar} alt="" width={64} height={64} className={styles.avatar} priority />
        <h1 className={styles.title}>{title}</h1>
        {children}
        <footer className={styles.footer}>{footer}</footer>
      </div>
      <Link href="/" className={styles.home}>
        ← Back to Travify
      </Link>
    </section>
  );
}
