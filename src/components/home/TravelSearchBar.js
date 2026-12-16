"use client";

import { useRef, useState } from "react";
import Form from "next/form";
import { BsCalendar2Date } from "react-icons/bs";
import { IoLocation } from "react-icons/io5";
import { LuAtom } from "react-icons/lu";
import { FaSearch } from "react-icons/fa";
import { LANDSCAPES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import styles from "./TravelSearchBar.module.css";

/** "City or address · Add Dates · Landscape Type" trip finder → /destinations?q=&date=&landscape= */
export default function TravelSearchBar({ defaults = {} }) {
  const [date, setDate] = useState(defaults.date || "");
  const [editingDate, setEditingDate] = useState(false);
  const dateRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);

  function openDate() {
    setEditingDate(true);
    requestAnimationFrame(() => {
      const el = dateRef.current;
      if (!el) return;
      el.focus();
      try {
        el.showPicker?.();
      } catch {
        /* showPicker may be blocked; the focused input is still usable */
      }
    });
  }

  return (
    <Form action="/destinations" className={styles.bar} aria-label="Find your trip">
      <div className={`${styles.item} ${styles.location}`}>
        <IoLocation aria-hidden="true" />
        <label htmlFor="trip-q" className="sr-only">
          City or address
        </label>
        <input
          id="trip-q"
          name="q"
          type="text"
          placeholder="City or address"
          defaultValue={defaults.q || ""}
          maxLength={80}
          autoComplete="off"
          className={styles.control}
        />
      </div>

      <div className={styles.item}>
        <BsCalendar2Date aria-hidden="true" />
        {editingDate || date ? (
          <>
            <label htmlFor="trip-date" className="sr-only">
              Travel date
            </label>
            <input
              ref={dateRef}
              id="trip-date"
              name="date"
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onBlur={() => !date && setEditingDate(false)}
              className={`${styles.control} ${styles.date}`}
            />
          </>
        ) : (
          <button type="button" className={styles.fake} onClick={openDate}>
            Add Dates
          </button>
        )}
        {date && !editingDate && <span className="sr-only">Selected {formatDate(date)}</span>}
      </div>

      <div className={styles.item}>
        <LuAtom aria-hidden="true" />
        <label htmlFor="trip-landscape" className="sr-only">
          Landscape type
        </label>
        <select id="trip-landscape" name="landscape" defaultValue={defaults.landscape || ""} className={`${styles.control} ${styles.select}`}>
          <option value="">Landscape Type</option>
          {LANDSCAPES.map((l) => (
            <option key={l.value} value={l.value.toLowerCase()}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className={styles.submit}>
        <FaSearch aria-hidden="true" />
        <span>Search</span>
      </button>
    </Form>
  );
}
