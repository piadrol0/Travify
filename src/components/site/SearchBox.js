"use client";

import { useEffect, useId, useRef, useState } from "react";
import Form from "next/form";
import { useRouter } from "next/navigation";
import { FaSearch } from "react-icons/fa";
import { IoLocationSharp } from "react-icons/io5";
import { MdArticle } from "react-icons/md";
import styles from "./SearchBox.module.css";

/**
 * Header search with live suggestions (combobox pattern).
 * Without JavaScript it still works as a plain GET form to /destinations?q=…
 */
export default function SearchBox({ className = "", defaultValue = "" }) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-list`;
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState({ destinations: [], posts: [] });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);

  const options = [
    ...results.destinations.map((d) => ({
      key: `d-${d.slug}`,
      href: `/destinations/${d.slug}`,
      label: d.title,
      meta: `${d.location}, ${d.country}`,
      type: "destination",
    })),
    ...results.posts.map((p) => ({ key: `p-${p.slug}`, href: `/blog/${p.slug}`, label: p.title, meta: "Travel story", type: "post" })),
  ];

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (res.ok) {
          setResults(await res.json());
          setActive(-1);
        }
      } catch {
        /* aborted or offline: keep previous results */
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function onPointerDown(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const showList = open && query.trim().length >= 2;

  function onKeyDown(e) {
    if (!showList) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (options.length ? (i + 1) % options.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (options.length ? (i - 1 + options.length) % options.length : -1));
    } else if (e.key === "Enter" && active >= 0 && options[active]) {
      e.preventDefault();
      setOpen(false);
      router.push(options[active].href);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={boxRef} className={`${styles.box} ${className}`}>
      <Form action="/destinations" role="search" className={styles.form} onSubmit={() => setOpen(false)}>
        <label htmlFor={`${id}-input`} className="sr-only">
          Search destinations
        </label>
        <span className={styles.icon} aria-hidden="true">
          {loading ? <span className="tv-spinner" /> : <FaSearch />}
        </span>
        <input
          id={`${id}-input`}
          type="search"
          name="q"
          className={styles.input}
          placeholder="Where to? e.g. Hallstatt, Austria"
          autoComplete="off"
          enterKeyHint="search"
          maxLength={80}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (e.target.value.trim().length < 2) setResults({ destinations: [], posts: [] });
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        />
      </Form>
      {showList && (
        <div className={styles.panel}>
          <ul id={listId} role="listbox" aria-label="Search suggestions" className={styles.list}>
            {options.map((o, i) => (
              <li key={o.key} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <a
                  href={o.href}
                  className={`${styles.option} ${i === active ? styles.active : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    router.push(o.href);
                  }}
                >
                  <span className={styles.optionIcon} aria-hidden="true">
                    {o.type === "destination" ? <IoLocationSharp /> : <MdArticle />}
                  </span>
                  <span>
                    <span className={styles.optionLabel}>{o.label}</span>
                    <span className={styles.optionMeta}>{o.meta}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {!loading && options.length === 0 && <p className={styles.empty}>No matches yet — press Enter to search all destinations.</p>}
          <button
            type="button"
            className={styles.all}
            onClick={() => {
              setOpen(false);
              router.push(`/destinations?q=${encodeURIComponent(query.trim())}`);
            }}
          >
            See all results for “{query.trim()}”
          </button>
        </div>
      )}
    </div>
  );
}
