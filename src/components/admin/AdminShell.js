"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdDashboard,
  MdEventNote,
  MdPlace,
  MdHotel,
  MdArticle,
  MdFormatQuote,
  MdMarkEmailRead,
  MdPeople,
  MdSettings,
  MdHistory,
  MdMenu,
  MdClose,
  MdOpenInNew,
  MdLogout,
  MdShoppingBag,
  MdInbox,
  MdStorefront,
} from "react-icons/md";
import Logo from "@/components/site/Logo";
import { logoutAction } from "@/app/actions/auth";
import { ROLE_LABELS } from "@/lib/constants";
import styles from "./Admin.module.css";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", Icon: MdDashboard, exact: true },
      { href: "/admin/bookings", label: "Bookings", Icon: MdEventNote, badgeKey: "pending" },
      { href: "/admin/orders", label: "Orders", Icon: MdShoppingBag, badgeKey: "orders" },
      { href: "/admin/messages", label: "Messages", Icon: MdInbox, badgeKey: "messages" },
      { href: "/admin/activity", label: "Activity log", Icon: MdHistory },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/destinations", label: "Destinations", Icon: MdPlace },
      { href: "/admin/stays", label: "Stays", Icon: MdHotel },
      { href: "/admin/posts", label: "Stories", Icon: MdArticle },
      { href: "/admin/testimonials", label: "Testimonials", Icon: MdFormatQuote },
      { href: "/admin/products", label: "Shop products", Icon: MdStorefront },
    ],
  },
  {
    label: "Audience & settings",
    items: [
      { href: "/admin/subscribers", label: "Subscribers", Icon: MdMarkEmailRead },
      { href: "/admin/users", label: "Users", Icon: MdPeople, adminOnly: true, badgeKey: "resets" },
      { href: "/admin/settings", label: "Site settings", Icon: MdSettings, adminOnly: true },
    ],
  },
];

const BADGE_WORDS = { pending: "pending", resets: "open requests", orders: "pending", messages: "unread" };

export default function AdminShell({ user, pendingCount = 0, resetCount = 0, orderCount = 0, messageCount = 0, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close mobile nav after navigation
    setOpen(false);
  }, [pathname]);

  const badges = { pending: pendingCount, resets: resetCount, orders: orderCount, messages: messageCount };
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((n) => !n.adminOnly || user.role === "ADMIN") }));
  const isActive = (n) => (n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(`${n.href}/`));

  return (
    <div className={styles.shell}>
      <a href="#admin-main" className="skip-link">
        Skip to content
      </a>
      <header className={styles.mobileBar}>
        <button type="button" className={styles.menuBtn} onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open}>
          <MdMenu aria-hidden="true" />
        </button>
        <Link href="/admin" className={styles.mobileLogo} aria-label="Travify admin home">
          <Logo />
        </Link>
        <span className={styles.mobileTag}>Admin</span>
      </header>

      {open && <div className={styles.scrim} onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`} aria-label="Admin navigation">
        <div className={styles.sideTop}>
          <Link href="/admin" className={styles.logo} aria-label="Travify admin home">
            <Logo />
          </Link>
          <button type="button" className={styles.closeBtn} onClick={() => setOpen(false)} aria-label="Close navigation">
            <MdClose aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Admin sections">
          {groups.map((g) => (
            <div key={g.label} className={styles.navGroup}>
              <p className={styles.navLabel}>{g.label}</p>
              <ul className={styles.nav}>
                {g.items.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className={styles.navLink} aria-current={isActive(n) ? "page" : undefined}>
                      <n.Icon aria-hidden="true" />
                      <span>{n.label}</span>
                      {n.badgeKey && badges[n.badgeKey] > 0 && (
                        <span className={styles.navBadge} aria-label={`${badges[n.badgeKey]} ${BADGE_WORDS[n.badgeKey]}`}>
                          {badges[n.badgeKey]}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className={styles.sideBottom}>
          <Link href="/" className={styles.navLink} target="_blank" rel="noopener">
            <MdOpenInNew aria-hidden="true" />
            <span>View website</span>
          </Link>
          <div className={styles.me}>
            <span className={styles.avatar} aria-hidden="true">
              {user.name
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
            <span className={styles.meText}>
              <strong>{user.name}</strong>
              <small>{ROLE_LABELS[user.role]}</small>
            </span>
          </div>
          <form action={logoutAction}>
            <button type="submit" className={`${styles.navLink} ${styles.logout}`}>
              <MdLogout aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      <main id="admin-main" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
