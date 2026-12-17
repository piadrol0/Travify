"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdLogout, MdOutlineDashboard, MdOutlineEventNote, MdOutlinePerson } from "react-icons/md";
import { useSession } from "./SessionProvider";
import { logoutAction } from "@/app/actions/auth";
import styles from "./HeaderMenus.module.css";

export function initials(name = "") {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase() || "T"
  );
}

/** "Sign in" link for visitors, avatar menu for signed-in users. */
export default function AccountMenu({ signInClassName = "", avatarClassName = "" }) {
  const { status, user } = useSession();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigation
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => rootRef.current && !rootRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (status === "loading") return <span className={styles.avatarPlaceholder} aria-hidden="true" />;

  if (!user) {
    return (
      <Link href={pathname && pathname !== "/" ? `/login?next=${encodeURIComponent(pathname)}` : "/login"} className={signInClassName}>
        Sign in
      </Link>
    );
  }

  const isStaff = user.role === "ADMIN" || user.role === "EDITOR";
  return (
    <div className={`${styles.menuRoot} ${avatarClassName}`} ref={rootRef}>
      <button
        type="button"
        className={styles.avatar}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {/* The initials are a picture of the person, so the button is named by the hidden text instead. */}
        <span aria-hidden="true">{initials(user.name)}</span>
        <span className="sr-only">Account menu for {user.name}</span>
      </button>
      {open && (
        <div className={`${styles.popover} ${styles.accountPopover}`} role="menu" aria-label="Account">
          <div className={styles.accountHead}>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <div className={styles.menuList}>
            <Link role="menuitem" href="/account#bookings" className={styles.menuItem}>
              <MdOutlineEventNote aria-hidden="true" /> My bookings
            </Link>
            <Link role="menuitem" href="/account#profile" className={styles.menuItem}>
              <MdOutlinePerson aria-hidden="true" /> Account settings
            </Link>
            {isStaff && (
              <Link role="menuitem" href="/admin" className={styles.menuItem}>
                <MdOutlineDashboard aria-hidden="true" /> Admin dashboard
              </Link>
            )}
            <form action={logoutAction}>
              <button type="submit" role="menuitem" className={styles.menuItem}>
                <MdLogout aria-hidden="true" /> Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
