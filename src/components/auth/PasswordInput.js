"use client";

import { useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./AuthForms.module.css";

/** Labelled password field with a show/hide toggle. */
export default function PasswordInput({ id, label, error, hint, labelAction, ...props }) {
  const [visible, setVisible] = useState(false);
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={formStyles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={formStyles.label}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className={styles.passwordWrap}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={formStyles.control}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={id}
        >
          {visible ? <IoEyeOffOutline aria-hidden="true" /> : <IoEyeOutline aria-hidden="true" />}
        </button>
      </div>
      {hint && !error && (
        <span id={`${id}-hint`} className={formStyles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="tv-field-error">
          {error}
        </span>
      )}
    </div>
  );
}
