"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import SearchBox from "./SearchBox";
import SearchDialog from "./SearchDialog";
import NotificationsMenu from "./NotificationsMenu";
import CartLink from "./CartLink";
import AccountMenu from "./AccountMenu";
import MenuDrawer from "./MenuDrawer";
import { useSession } from "./SessionProvider";
import { PRIMARY_NAV } from "@/lib/site";
import styles from "./SiteHeader.module.css";

function isActive(pathname, href) {
  if (href.startsWith("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Site-wide header. Every public page opens with a photograph, so the header starts
 * transparent (white type) and becomes a solid bar once the page scrolls.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const { user } = useSession();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`${styles.header} ${solid ? styles.solid : styles.overlay}`} data-tone={solid ? "light" : "overlay"}>
      <div className={`tv-container ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="Travify home">
          <Logo className={styles.logoSvg} />
        </Link>

        <nav className={styles.nav} aria-label="Main">
          <ul>
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.navLink} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <SearchBox className={styles.search} tone={solid ? "light" : "overlay"} />
          <SearchDialog buttonClassName={`${styles.iconButton} ${styles.searchToggle}`} />
          <NotificationsMenu buttonClassName={`${styles.iconButton} ${user ? "" : styles.guestBell}`} />
          <CartLink className={styles.iconButton} />
          <AccountMenu signInClassName={styles.signIn} avatarClassName={styles.avatarButton} />
          <MenuDrawer buttonClassName={`${styles.iconButton} ${styles.menuToggle}`} />
        </div>
      </div>
    </header>
  );
}
