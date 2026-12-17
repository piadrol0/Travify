"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Modal from "@/components/ui/Modal";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import Ticket from "@/components/ui/Ticket";
import formStyles from "@/components/ui/Form.module.css";
import { useSession } from "@/components/site/SessionProvider";
import { createBookingAction } from "@/app/actions/booking";
import { formatDate, formatPrice } from "@/lib/format";
import styles from "./BookingModal.module.css";

function isoToday() {
  return new Date().toISOString().slice(0, 10);
}
function isoMax() {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() + 2);
  return d.toISOString().slice(0, 10);
}

export default function BookingModal({ item, open, onClose }) {
  const isStay = item.kind === "stay";
  const { user } = useSession();
  const [state, formAction] = useActionState(createBookingAction, null);
  const [guests, setGuests] = useState(Number(state?.values?.guests) || 2);
  const [nights, setNights] = useState(Number(state?.values?.nights) || 3);

  const values = state?.values || {};
  const errors = state?.fieldErrors || {};
  const qty = isStay ? Number(nights) || 0 : Number(guests) || 0;
  const estimate = item.unitPrice == null ? null : item.unitPrice * qty;
  const unit = isStay ? "per night" : "per person";

  if (state?.ok) {
    return (
      <Modal open={open} onClose={onClose} title="Booking request sent" labelledBy="booking-title">
        <div className={styles.success} role="status">
          <Ticket
            orientation="vertical"
            tone="deep"
            headerRight="Booking request"
            title={state.itemTitle}
            fields={[
              { label: isStay ? "Check-in" : "Travel date", value: formatDate(state.travelDate) },
              { label: "Guests", value: state.guests },
              ...(state.nights ? [{ label: "Nights", value: state.nights }] : []),
              ...(state.estimatedTotal != null ? [{ label: "Estimated total", value: formatPrice(state.estimatedTotal) }] : []),
            ]}
            stub={
              <div className={styles.stubRow}>
                <span>
                  <small>Reference</small>
                  <strong className={styles.reference}>{state.reference}</strong>
                </span>
                <span className={styles.pending}>Pending</span>
              </div>
            }
          />
          <p className={styles.note}>
            We&apos;ll check availability and email you at <strong>{state.email}</strong> within 24 hours. No payment is taken until your trip is
            confirmed.
          </p>
          <div className={formStyles.actions}>
            {state.signedIn ? (
              <Link href="/account#bookings" className="tv-btn tv-btn-secondary" onClick={onClose}>
                View my bookings
              </Link>
            ) : (
              <Link href="/signup" className="tv-btn tv-btn-secondary" onClick={onClose}>
                Create an account to track it
              </Link>
            )}
            <button type="button" className="tv-btn tv-btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title={`Book ${item.title}`} description="Request your dates — we confirm availability personally." labelledBy="booking-title">
      <div className={styles.summary}>
        {item.image && (
          <span className={styles.thumb}>
            <Image src={item.image} alt="" fill sizes="72px" />
          </span>
        )}
        <span className={styles.summaryText}>
          <strong>{item.title}</strong>
          <span>{item.unitPrice != null ? `From ${formatPrice(item.unitPrice)} ${unit}` : "Price on request"}</span>
        </span>
      </div>

      <form action={formAction} className={formStyles.form} noValidate>
        <input type="hidden" name="kind" value={item.kind} />
        <input type="hidden" name="itemId" value={item.id} />
        {state?.error && (
          <div className="tv-alert tv-alert-error" role="alert">
            {state.error}
          </div>
        )}
        <div className={formStyles.row}>
          <Field label="Full name" name="fullName" required autoComplete="name" maxLength={100} defaultValue={values.fullName ?? user?.name ?? ""} error={errors.fullName} />
          <Field
            label="Email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            defaultValue={values.email ?? user?.email ?? ""}
            error={errors.email}
          />
        </div>
        <div className={formStyles.row}>
          <Field
            label={isStay ? "Check-in date" : "Travel date"}
            name="travelDate"
            type="date"
            required
            min={isoToday()}
            max={isoMax()}
            defaultValue={values.travelDate ?? item.defaultDate ?? ""}
            error={errors.travelDate}
          />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} defaultValue={values.phone ?? ""} error={errors.phone} />
        </div>
        <div className={formStyles.row}>
          <Field
            label="Guests"
            name="guests"
            type="number"
            required
            min={1}
            max={20}
            inputMode="numeric"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            error={errors.guests}
          />
          {isStay && (
            <Field
              label="Nights"
              name="nights"
              type="number"
              required
              min={1}
              max={60}
              inputMode="numeric"
              value={nights}
              onChange={(e) => setNights(e.target.value)}
              error={errors.nights}
            />
          )}
        </div>
        <Field
          label="Message"
          name="message"
          as="textarea"
          rows={3}
          maxLength={1000}
          placeholder="Special requests, dietary needs, flexibility on dates…"
          defaultValue={values.message ?? ""}
          error={errors.message}
        />
        <div className={styles.estimate} aria-live="polite">
          <span>
            Estimated total
            <small>{estimate != null ? `${formatPrice(item.unitPrice)} × ${qty} ${isStay ? (qty === 1 ? "night" : "nights") : qty === 1 ? "guest" : "guests"}` : "We'll quote your price"}</small>
          </span>
          <strong>{estimate != null ? formatPrice(estimate) : "On request"}</strong>
        </div>
        <p className={styles.note}>No payment now. We confirm availability and the final price by email.</p>
        <div className={formStyles.actions}>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <SubmitButton className="tv-btn tv-btn-primary" pendingText="Sending request…">
            Send booking request
          </SubmitButton>
        </div>
      </form>
    </Modal>
  );
}
