"use client";

import { useDeferredValue, useState } from "react";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./Content.module.css";

/** Glossary with a live filter. Every term is in the server-rendered HTML, so it works without JavaScript. */
export default function GlossarySearch({ entries }) {
  const [text, setText] = useState("");
  const query = useDeferredValue(text.trim().toLowerCase());
  const shown = query ? entries.filter((e) => `${e.term} ${e.definition}`.toLowerCase().includes(query)) : entries;

  return (
    <>
      <div className={styles.search} role="search" aria-label="Glossary">
        <label htmlFor="glossary-search" className={formStyles.label}>
          Search the glossary
        </label>
        <input
          id="glossary-search"
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={formStyles.control}
          placeholder="For example, fjord"
          autoComplete="off"
        />
      </div>
      <p className={styles.searchCount} role="status">
        {shown.length === 0 ? "No terms match. Try a shorter word." : `${shown.length} ${shown.length === 1 ? "term" : "terms"}`}
      </p>
      {shown.length > 0 && (
        <dl className={styles.terms}>
          {shown.map((e) => (
            <div key={e.term} className={styles.term}>
              <dt>{e.term}</dt>
              <dd>{e.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}
