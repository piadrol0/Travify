import Image from "next/image";
import Link from "next/link";
import { IoMail } from "react-icons/io5";
import logo from "@/assets/logo.svg";
import SearchBox from "./SearchBox";
import NotificationsMenu from "./NotificationsMenu";
import MenuDrawer from "./MenuDrawer";
import styles from "./HeaderBar.module.css";

/** Top bar shown over hero images: logo, search, contact, notifications and menu. */
export default function HeaderBar({ searchDefault = "" }) {
  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.logo} aria-label="Travify home">
        <Image src={logo} alt="Travify" unoptimized priority />
      </Link>
      <SearchBox className={styles.search} defaultValue={searchDefault} />
      <div className={styles.icons}>
        <Link href="/#contact" className={styles.iconButton} aria-label="Contact us">
          <IoMail aria-hidden="true" />
        </Link>
        <NotificationsMenu buttonClassName={styles.iconButton} />
        <MenuDrawer buttonClassName={styles.iconButton} />
      </div>
    </header>
  );
}
