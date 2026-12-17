"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { IoClose } from "react-icons/io5";
import { MdLogout } from "react-icons/md";
import Logo from "./Logo";
import { initials } from "./AccountMenu";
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the drawer after client-side navigation
    setOpen(false);
  }, [pathname]);

  const isStaff = user && (user.role === "ADMIN" || user.role === "EDITOR");
  const close = () => setOpen(false);

  return (
    <>
      <button type="button" className={buttonClassName} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <HiOutlineMenuAlt3 aria-hidden="true" />
      </button>
      <dialog
        ref={ref}
        className={styles.drawer}
        aria-label="Site menu"
        onClose={close}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
      >
        <div className={styles.drawerInner}>
          <div className={styles.drawerTop}>
            <Link href="/" className={styles.drawerLogo} aria-label="Travify home" onClick={close}>
              <Logo />
            </Link>
            <button type="button" className={styles.sheetClose} aria-label="Close menu" onClick={close}>
              <IoClose aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Main">
            <ul className={styles.drawerNav}>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} onClick={close}>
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
                <div className={styles.drawerUser}>
                  <span className={styles.avatar} aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span>
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </span>
                </div>
                <div className={styles.drawerButtons}>
                  <Link href="/account#bookings" className="tv-btn tv-btn-secondary" onClick={close}>
                    My bookings
                  </Link>
                  {isStaff && (
                    <Link href="/admin" className="tv-btn tv-btn-secondary" onClick={close}>
                      Admin dashboard
                    </Link>
                  )}
                </div>
                <form action={logoutAction}>
                  <button type="submit" className={`tv-btn tv-btn-ghost tv-btn-block ${styles.drawerSignOut}`}>
                    <MdLogout aria-hidden="true" /> Sign out
                  </button>
                </form>
              </>
            )}
            {status !== "loading" && !user && (
              <div className={styles.drawerButtons}>
                <Link href="/login" className="tv-btn tv-btn-primary" onClick={close}>
                  Sign in
                </Link>
                <Link href="/signup" className="tv-btn tv-btn-secondary" onClick={close}>
                  Create an account
                </Link>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
