"use client";

import { useBooking } from "./BookingProvider";

/**
 * Opens the booking dialog for a destination or a stay.
 * item: { kind: "destination" | "stay", id, title, unitPrice, image, defaultDate? }
 */
export default function BookButton({ item, className = "tv-btn tv-btn-primary", children = "Book Now", ...props }) {
  const { openBooking } = useBooking();
  return (
    <button type="button" className={className} onClick={() => openBooking(item)} aria-haspopup="dialog" {...props}>
      {children}
    </button>
  );
}
