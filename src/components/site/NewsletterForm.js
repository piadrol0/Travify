"use client";

import { useActionState } from "react";
import { IoCheckmarkCircle, IoMail } from "react-icons/io5";
import { subscribeAction } from "@/app/actions/newsletter";
import SubmitButton from "@/components/ui/SubmitButton";
import styles from "./SiteFooter.module.css";

export default function NewsletterForm() {
  const [state, formAction] = useActionState(subscribeAction, null);
  return (
    <>
      <form action={formAction} className={styles.form} noValidate>
        <IoMail aria-hidden="true" className={styles.formIcon} />
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          placeholder="Your email address"
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={state && !state.ok ? state.email : ""}
          aria-invalid={state && !state.ok ? true : undefined}
          aria-describedby="newsletter-status"
        />
        <SubmitButton className={styles.submit} pendingText="Subscribing…">
          Subscribe
        </SubmitButton>
      </form>
      <div id="newsletter-status" className={styles.status} role="status" aria-live="polite">
        {state?.ok && (
          <span className={styles.statusOk}>
            <IoCheckmarkCircle aria-hidden="true" /> {state.message}
          </span>
        )}
        {state && !state.ok && <span className={styles.statusError}>{state.error}</span>}
      </div>
    </>
  );
}
