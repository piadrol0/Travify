import Logo from "@/components/site/Logo";
import styles from "./Ticket.module.css";

/**
 * Boarding-pass style ticket: the Travify signature for bookings.
 * fields: [{ label, value, wide? }], stub: React node (reference, status, actions)
 * orientation: "horizontal" (stub on the right; stacks on phones) | "vertical"
 */
export default function Ticket({ title, fields = [], stub, orientation = "horizontal", tone = "mist", headerRight, className = "", as: Tag = "div", ...rest }) {
  return (
    <Tag className={`${styles.ticket} ${styles[orientation]} ${styles[tone]} ${className}`} {...rest}>
      <div className={styles.main}>
        <div className={styles.head}>
          <Logo className={styles.logo} title="Travify" />
          {headerRight && <span className={styles.headRight}>{headerRight}</span>}
        </div>
        {title && <p className={styles.title}>{title}</p>}
        {fields.length > 0 && (
          <dl className={styles.fields}>
            {fields.map((f) => (
              <div key={f.label} className={f.wide ? styles.wide : undefined}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {stub && <div className={styles.stub}>{stub}</div>}
    </Tag>
  );
}
