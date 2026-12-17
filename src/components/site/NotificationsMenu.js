"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PiBellSimple } from "react-icons/pi";
import { useSession } from "./SessionProvider";
import { markAllNotificationsRead } from "@/app/actions/notifications";
import { relativeTime } from "@/lib/format";
import styles from "./HeaderMenus.module.css";

export default function NotificationsMenu({ buttonClassName = "" }) {
  const { status, user, unread, notifications, setUnread } = useSession();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && user && unread > 0) {
      setUnread(0);
      markAllNotificationsRead().catch(() => {});
    }
  }

  const label = unread > 0 ? `Notifications, ${unread} unread` : "Notifications";

  return (
    <div className={styles.menuRoot} ref={rootRef}>
      <button
        type="button"
        className={`${buttonClassName} ${styles.bellButton}`}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={toggle}
      >
        <PiBellSimple aria-hidden="true" />
        {unread > 0 && (
          <span className={styles.badge} aria-hidden="true">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className={styles.popover} role="dialog" aria-label="Notifications">
          <div className={styles.popoverHeader}>
            <strong>Notifications</strong>
            {user && (
              <Link href="/account#notifications" className={styles.popoverLink} onClick={() => setOpen(false)}>
                View all
              </Link>
            )}
          </div>
          {status === "loading" && (
            <p className={styles.popoverEmpty}>
              <span className="tv-spinner" aria-hidden="true" /> Loading…
            </p>
          )}
          {status === "error" && <p className={styles.popoverEmpty}>Notifications could not be loaded. Please try again.</p>}
          {status === "ready" && !user && (
            <div className={styles.popoverEmpty}>
              <p>Sign in to get updates about your bookings.</p>
              <Link href="/login" className="tv-btn tv-btn-primary tv-btn-sm" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            </div>
          )}
          {status === "ready" && user && notifications.length === 0 && (
            <p className={styles.popoverEmpty}>You&apos;re all caught up. Booking updates will appear here.</p>
          )}
          {status === "ready" && user && notifications.length > 0 && (
            <ul className={styles.notifList}>
              {notifications.map((n) => (
                <li key={n.id} className={n.readAt ? "" : styles.unread}>
                  <Link href={n.link || "/account"} onClick={() => setOpen(false)}>
                    <span className={styles.notifTitle}>{n.title}</span>
                    <span className={styles.notifBody}>{n.body}</span>
                    <span className={styles.notifTime}>{relativeTime(n.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
