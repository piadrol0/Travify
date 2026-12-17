"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { IoChevronForward, IoClose } from "react-icons/io5";
import { MdLogout } from "react-icons/md";
import Logo from "./Logo";
import { initials } from "./AccountMenu";
import { useSession } from "./SessionProvider";
import { logoutAction } from "@/app/actions/auth";
import { MENU_EXTRAS, NAV_LINKS } from "@/lib/site";
import styles from "./HeaderMenus.module.css";

function isCurrent(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Phone and tablet menu: a native modal <dialog> (focus stays inside, Escape closes it, the page behind is inert)
 * that slides in from the right. Its top bar mirrors the header, so the close button sits where the menu button was.
 */
export default function MenuDrawer({ buttonClassName = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const pathname = usePathname();
  const { user, status } = useSession();

  const cancelClosing = useRef(null);

  // Let the slide-out play before the dialog leaves the top layer (skipped when motion is reduced).
  const finishClose = useCallback(() => {
    const dialog = ref.current;
    if (!dialog?.open || cancelClosing.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }
    dialog.dataset.closing = "true";
    let timer = 0;
    const cleanUp = () => {
      clearTimeout(timer);
      dialog.removeEventListener("animationend", onEnd);
      delete dialog.dataset.closing;
      cancelClosing.current = null;
    };
    const done = () => {
      cleanUp();
      if (dialog.open) dialog.close();
    };
    function onEnd(event) {
      if (event.target === dialog && !event.pseudoElement && event.animationName.includes("drawer-out")) done();
    }
    dialog.addEventListener("animationend", onEnd);
    // Fallback for tabs where animations are paused, so the menu always closes.
    timer = setTimeout(done, 400);
    cancelClosing.current = cleanUp;
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      cancelClosing.current?.();
      if (!dialog.open) dialog.showModal();
    } else {
      finishClose();
    }
  }, [open, finishClose]);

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
        data-scroll-lock=""
        aria-label="Site menu"
        onCancel={(e) => {
          // Escape: animate out like the close button instead of vanishing.
          e.preventDefault();
          close();
        }}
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
            {/* The menu opens with focus on the close button, so Enter or Escape dismisses it. */}
            <button type="button" className={styles.sheetClose} aria-label="Close menu" onClick={close} autoFocus>
              <IoClose aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Main" className={styles.drawerBody}>
            <ul className={styles.drawerNav}>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={isCurrent(pathname, l.href) ? "page" : undefined} onClick={close}>
                    {l.label}
                    <IoChevronForward aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className={styles.drawerHeading}>Guides and help</h2>
            <ul className={styles.drawerExtras}>
              {MENU_EXTRAS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={isCurrent(pathname, l.href) ? "page" : undefined} onClick={close}>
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
                  <Link href="/account#profile" className="tv-btn tv-btn-secondary" onClick={close}>
                    Account settings
                  </Link>
                  {isStaff && (
                    <Link href="/admin" className={`tv-btn tv-btn-secondary ${styles.drawerWide}`} onClick={close}>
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
