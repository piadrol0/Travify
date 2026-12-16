"use client";

import { useState } from "react";
import { IoEye, IoEyeOff } from "react-icons/io5";
import styles from "./AuthCard.module.css";

export default function PasswordInput({ id, label, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={styles.passwordRow}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input id={id} type={visible ? "text" : "password"} className={styles.input} {...props} />
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        aria-controls={id}
      >
        {visible ? <IoEyeOff aria-hidden="true" /> : <IoEye aria-hidden="true" />}
      </button>
    </div>
  );
}
