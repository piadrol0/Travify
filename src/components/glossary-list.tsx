"use client";

import { useDeferredValue, useState } from "react";
import { glossary } from "@/content/glossary";
import { plural } from "@/lib/format";

export function GlossaryList() {
  const [text, setText] = useState("");
  const search = useDeferredValue(text.trim().toLowerCase());
  const shown = glossary.filter((entry) => `${entry.term} ${entry.definition}`.toLowerCase().includes(search));
  return (
    <div className="max-w-3xl">
      <label htmlFor="glossary-search" className="mb-1.5 block font-semibold">
        Search the glossary
      </label>
      <input
        id="glossary-search"
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="field max-w-md"
      />
      <p role="status" className="mt-3 text-ink-soft">
        {shown.length ? plural(shown.length, "term") : "No terms match. Try a shorter word."}
      </p>
      <dl className="mt-6 divide-y divide-line border-y border-line">
        {shown.map((entry) => (
          <div key={entry.term} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]">
            <dt className="font-display text-xl font-semibold leading-tight">{entry.term}</dt>
            <dd>{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
