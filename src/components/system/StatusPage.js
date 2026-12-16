import Link from "next/link";
import { MdSentimentVeryDissatisfied } from "react-icons/md";
import styles from "./StatusPage.module.css";

/** Full-page status screen (404 / errors) in the original Travify 404 style. */
export default function StatusPage({ title, message, children, icon = true }) {
  return (
    <div className={styles.body}>
      <div className={styles.page404}>
        {icon && (
          <div className={styles.part1404} aria-hidden="true">
            <MdSentimentVeryDissatisfied />
          </div>
        )}
        <div className={styles.part2404}>
          <h1>{title}</h1>
        </div>
        <div className={styles.part3404}>
          <p>{message}</p>
          <div className={styles.actions}>
            {children || (
              <>
                <Link href="/" className="tv-btn tv-btn-outline-light">
                  Back to home
                </Link>
                <Link href="/destinations" className="tv-btn tv-btn-outline-light">
                  Browse destinations
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
