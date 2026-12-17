"use client";

import { useState } from "react";
import { IoCheckmark, IoShareSocialOutline } from "react-icons/io5";

/** Uses the native share sheet when available, otherwise copies the link. */
export default function ShareButton({ title, className = "tv-btn tv-btn-secondary tv-btn-sm" }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <button type="button" className={className} onClick={share} aria-live="polite">
      {copied ? <IoCheckmark aria-hidden="true" /> : <IoShareSocialOutline aria-hidden="true" />}
      {copied ? "Link copied" : "Share story"}
    </button>
  );
}
