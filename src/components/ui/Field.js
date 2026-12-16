import styles from "./Form.module.css";

/**
 * Labelled form control with inline error message.
 * `as` can be "input" (default), "textarea" or "select".
 */
export default function Field({ label, name, error, hint, as = "input", className = "", children, id, ...props }) {
  const fieldId = id || `f-${name}`;
  const describedBy = [error ? `${fieldId}-error` : null, hint ? `${fieldId}-hint` : null].filter(Boolean).join(" ") || undefined;
  const Control = as;
  return (
    <div className={`${styles.field} ${className}`}>
      <label htmlFor={fieldId} className={styles.label}>
        {label}
        {props.required ? null : <span className={styles.optional}> (optional)</span>}
      </label>
      <Control
        id={fieldId}
        name={name}
        className={styles.control}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Control>
      {hint && !error && (
        <span id={`${fieldId}-hint`} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={`${fieldId}-error`} className="tv-field-error">
          {error}
        </span>
      )}
    </div>
  );
}
