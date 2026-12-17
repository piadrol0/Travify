"use client";

import { useRef, useState } from "react";
import Form from "next/form";
import { FaSearch } from "react-icons/fa";
import { LANDSCAPES } from "@/lib/constants";
import styles from "./TripFinder.module.css";

/**
 * Trip finder styled as a boarding pass: where / when / landscape on the ticket,
 * the search action on the stub. Submits to /destinations?q=&date=&landscape=
 */
export default function TripFinder({ defaults = {}, className = "", tone = "photo" }) {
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
        /* the focused input is still usable */
      }
    });
  }

  return (
    <Form action="/destinations" className={`${styles.ticket} ${styles[tone] || ""} ${className}`} aria-label="Find your trip">
      <div className={styles.main}>
        <div className={styles.field}>
          <label htmlFor="trip-q" className={styles.label}>
            Where to
          </label>
          <input
            id="trip-q"
            name="q"
            type="text"
            placeholder="City, country or region"
            defaultValue={defaults.q || ""}
            maxLength={80}
            autoComplete="off"
            className={styles.control}
          />
        </div>

        <div className={styles.field}>
          {/* The label names the date input once it exists; the "Add dates" button reads "When, Add dates". */}
          <label id="trip-date-label" htmlFor={editingDate || date ? "trip-date" : undefined} className={styles.label}>
            When
          </label>
          {editingDate || date ? (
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
          ) : (
            <button
              type="button"
              id="trip-date-button"
              aria-labelledby="trip-date-label trip-date-button"
              className={`${styles.control} ${styles.fake}`}
              onClick={openDate}
            >
              Add dates
            </button>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="trip-landscape" className={styles.label}>
            Landscape
          </label>
          <select id="trip-landscape" name="landscape" defaultValue={defaults.landscape || ""} className={`${styles.control} ${styles.select}`}>
            <option value="">Any landscape</option>
            {LANDSCAPES.map((l) => (
              <option key={l.value} value={l.value.toLowerCase()}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.stub}>
        <button type="submit" className={`tv-btn tv-btn-primary tv-btn-lg ${styles.submit}`}>
          <FaSearch aria-hidden="true" />
          Find trips
        </button>
      </div>
    </Form>
  );
}
