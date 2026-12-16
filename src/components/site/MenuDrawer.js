"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useSession } from "./SessionProvider";
import { logoutAction } from "@/app/actions/auth";
import { NAV_LINKS } from "@/lib/site";
import styles from "./HeaderMenus.module.css";

export default function MenuDrawer({ buttonClassName = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const pathname = usePathname();
  const { user, status } = useSession();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Close the drawer after client-side navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync UI with route change
    setOpen(false);
  }, [pathname]);

  const isStaff = user && (user.role === "ADMIN" || user.role === "EDITOR");

  return (
    <>
      <button
        type="button"
        className={buttonClassName}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <FaAlignJustify aria-hidden="true" />
      </button>
      <dialog
        ref={ref}
        className={styles.drawer}
        aria-label="Site menu"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) setOpen(false);
        }}
      >
        <div className={styles.drawerInner}>
          <div className={styles.drawerTop}>
            <span className={styles.drawerBrand}>Travify</span>
            <button type="button" className={styles.drawerClose} aria-label="Close menu" onClick={() => setOpen(false)}>
              <IoClose aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Main">
            <ul className={styles.drawerNav}>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.drawerAccount}>
            {status === "loading" && <span className="tv-spinner" aria-label="Loading account" />}
            {status !== "loading" && user && (
              <>
                <p className={styles.drawerUser}>
                  Signed in as <strong>{user.name}</strong>
                </p>
                <Link href="/account" className="tv-btn tv-btn-outline" onClick={() => setOpen(false)}>
                  My account
                </Link>
                {isStaff && (
                  <Link href="/admin" className="tv-btn tv-btn-outline" onClick={() => setOpen(false)}>
                    Admin dashboard
                  </Link>
                )}
                <form action={logoutAction}>
                  <button type="submit" className="tv-btn tv-btn-dark">
                    Sign out
                  </button>
                </form>
              </>
            )}
            {status !== "loading" && !user && (
              <>
                <Link href="/login" className="tv-btn tv-btn-primary" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link href="/signup" className="tv-btn tv-btn-outline" onClick={() => setOpen(false)}>
                  Create an account
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
