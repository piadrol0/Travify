"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { IoCheckmarkCircle } from "react-icons/io5";
import Modal from "@/components/ui/Modal";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import { useSession } from "@/components/site/SessionProvider";
import { createBookingAction } from "@/app/actions/booking";
import { formatDate, formatPrice } from "@/lib/format";
import styles from "./BookingModal.module.css";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
function maxIso() {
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
  const estimate =
    item.unitPrice == null ? null : isStay ? item.unitPrice * (Number(nights) || 0) : item.unitPrice * (Number(guests) || 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={state?.ok ? "Booking request sent" : `Book ${item.title}`}
      description={
        state?.ok
          ? undefined
          : item.unitPrice != null
            ? `${isStay ? "From" : "From"} ${formatPrice(item.unitPrice)} ${isStay ? "per night" : "per person"}`
            : "Tell us when you'd like to travel and we'll take care of the rest."
      }
      labelledBy="booking-title"
    >
      {state?.ok ? (
        <div className={styles.success} role="status">
          <IoCheckmarkCircle className={styles.successIcon} aria-hidden="true" />
          <p>
            Thank you! Your request for <strong>{state.itemTitle}</strong> on <strong>{formatDate(state.travelDate)}</strong> has
            been received.
          </p>
          <p className={styles.reference}>
            Reference <strong>{state.reference}</strong>
          </p>
          <p className={styles.muted}>
            Our team will review availability and contact you at {state.email}.
            {state.signedIn ? " You can follow its status in My account." : ""}
          </p>
          <div className={formStyles.actions}>
            {state.signedIn && (
              <Link href="/account#bookings" className="tv-btn tv-btn-outline" onClick={onClose}>
                View my bookings
              </Link>
            )}
            <button type="button" className="tv-btn tv-btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form action={formAction} className={formStyles.form} noValidate>
          <input type="hidden" name="kind" value={item.kind} />
          <input type="hidden" name="itemId" value={item.id} />
          {state?.error && (
            <div className="tv-alert tv-alert-error" role="alert">
              {state.error}
            </div>
          )}
          <div className={formStyles.row}>
            <Field
              label="Full name"
              name="fullName"
              required
              autoComplete="name"
              maxLength={100}
              defaultValue={values.fullName ?? user?.name ?? ""}
              error={errors.fullName}
            />
            <Field
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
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
              min={todayIso()}
              max={maxIso()}
              defaultValue={values.travelDate ?? item.defaultDate ?? ""}
              error={errors.travelDate}
            />
            <Field
              label="Phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              defaultValue={values.phone ?? ""}
              error={errors.phone}
            />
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
            {isStay ? (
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
            ) : (
              <div className={styles.estimate} aria-live="polite">
                <span>Estimated total</span>
                <strong>{estimate != null ? formatPrice(estimate) : "On request"}</strong>
              </div>
            )}
          </div>
          {isStay && (
            <div className={`${styles.estimate} ${styles.estimateWide}`} aria-live="polite">
              <span>Estimated total</span>
              <strong>{estimate != null ? formatPrice(estimate) : "On request"}</strong>
            </div>
          )}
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
          <p className={styles.muted}>No payment is taken now. We&apos;ll confirm availability and the final price by email.</p>
          <div className={formStyles.actions}>
            <button type="button" className="tv-btn tv-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <SubmitButton pendingText="Sending…">Send booking request</SubmitButton>
          </div>
        </form>
      )}
    </Modal>
  );
}
