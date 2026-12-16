"use client";

import { MdDeleteOutline } from "react-icons/md";
import ConfirmAction from "@/components/ui/ConfirmAction";
import styles from "./Admin.module.css";

export default function DeleteButton({ action, id, label, message, variant = "icon" }) {
  return (
    <ConfirmAction
      action={action}
      fields={{ id }}
      title={`Delete ${label}?`}
      message={message || "This action cannot be undone."}
      confirmLabel="Delete"
      triggerAriaLabel={`Delete ${label}`}
      triggerClassName={variant === "icon" ? `${styles.iconAction} ${styles.iconDanger}` : "tv-btn tv-btn-outline"}
    >
      {variant === "icon" ? <MdDeleteOutline aria-hidden="true" /> : "Delete"}
    </ConfirmAction>
  );
}
