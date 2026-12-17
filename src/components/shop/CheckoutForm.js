"use client";

import { useActionState } from "react";
import { placeOrderAction } from "@/app/actions/shop";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";

/** Delivery and contact details for an order request. Prefilled for signed-in travellers. */
export default function CheckoutForm({ subtotal, defaults = {} }) {
  const [state, formAction] = useActionState(placeOrderAction, null);
  const v = state?.values || defaults;
  const e = state?.fieldErrors || {};
  return (
    <form action={formAction} className={formStyles.form} noValidate>
      <input type="hidden" name="expectedSubtotal" value={subtotal} />
      {state?.error && (
        <p className="tv-alert tv-alert-error" role="alert">
          {state.error}
        </p>
      )}
      <Field label="Full name" name="fullName" autoComplete="name" required defaultValue={v.fullName || ""} error={e.fullName} />
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={v.email || ""} error={e.email} />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone || ""} error={e.phone} hint="We only call if something is unclear." />
      <Field
        label="Delivery address"
        name="address"
        as="textarea"
        rows={3}
        autoComplete="street-address"
        required
        defaultValue={v.address || ""}
        error={e.address}
        hint="Street, town, postcode and country."
      />
      <Field label="Note" name="note" as="textarea" rows={2} defaultValue={v.note || ""} error={e.note} hint="For example, a date you need it by." />
      <SubmitButton className="tv-btn tv-btn-primary tv-btn-lg tv-btn-block" pendingText="Placing your order">
        Place order request
      </SubmitButton>
    </form>
  );
}
