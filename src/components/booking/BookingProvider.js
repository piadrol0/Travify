"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import dynamic from "next/dynamic";

// The modal (form + validation UI) is only downloaded when a visitor opens it.
const BookingModal = dynamic(() => import("./BookingModal"), { ssr: false });

const BookingContext = createContext({ openBooking: () => {} });

export function BookingProvider({ children }) {
  const [item, setItem] = useState(null);
  const [open, setOpen] = useState(false);

  const openBooking = useCallback((next) => {
    setItem(next);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      {item && <BookingModal key={`${item.kind}-${item.id}`} item={item} open={open} onClose={close} />}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
