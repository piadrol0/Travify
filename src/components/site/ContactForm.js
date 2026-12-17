"use client";

import { useActionState, useState } from "react";
import { IoCheckmarkCircle } from "react-icons/io5";
import { sendMessageAction } from "@/app/actions/contact";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import { MESSAGE_TOPICS } from "@/lib/constants";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./Contact.module.css";

function MessageForm({ defaults, onSent }) {
  const [state, formAction] = useActionState(async (prev, formData) => {
    const result = await sendMessageAction(prev, formData);
    if (result.ok) onSent(result.email);
    return result;
  }, null);
  const v = state?.values || defaults;
  const e = state?.fieldErrors || {};
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      {state?.error && (
        <p className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </p>
      )}
      <Field label="What is it about?" name="topic" as="select" required defaultValue={v.topic || "trip"} error={e.topic}>
        {MESSAGE_TOPICS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </Field>
      <div className={formStyles.row}>
        <Field label="Name" name="name" autoComplete="name" required defaultValue={v.name || ""} error={e.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={v.email || ""} error={e.email} />
      </div>
      <Field
        label="Booking or order reference"
        name="reference"
        defaultValue={v.reference || ""}
        error={e.reference}
        hint="If your message is about a booking or an order, for example TRV-7KQ2M9."
        autoCapitalize="characters"
        maxLength={10}
      />
      <Field label="Message" name="body" as="textarea" rows={6} required maxLength={3000} defaultValue={v.body || ""} error={e.body} />
      <div className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className={formStyles.actions}>
        <SubmitButton className="tv-btn tv-btn-primary tv-btn-lg" pendingText="Sending">
          Send message
        </SubmitButton>
      </div>
    </form>
  );
}

/** Contact form with a confirmation that replaces it once the message is saved. */
export default function ContactForm({ defaults = {} }) {
  const [sentTo, setSentTo] = useState(null);
  const [round, setRound] = useState(0);

  if (sentTo !== null) {
    return (
      <div className={styles.sent} role="status">
        <IoCheckmarkCircle aria-hidden="true" className={styles.sentIcon} />
        <h2>Message sent</h2>
        <p>
          Thank you. We reply to <strong>{sentTo}</strong> within one working day.
        </p>
        <button
          type="button"
          className="tv-btn tv-btn-secondary"
          onClick={() => {
            setSentTo(null);
            setRound((r) => r + 1);
          }}
        >
          Send another message
        </button>
      </div>
    );
  }
  return <MessageForm key={round} defaults={round === 0 ? defaults : { name: defaults.name, email: defaults.email }} onSent={setSentTo} />;
}
