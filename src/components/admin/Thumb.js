"use client";

import { useState } from "react";
import Image from "next/image";
import { MdHideImage } from "react-icons/md";
import styles from "./Admin.module.css";

/**
 * Small cover photo for admin lists. If the file is missing (for example a destination
 * added as a draft before its photo was uploaded) it shows a "No photo" tile instead of a broken image.
 */
export default function Thumb({ src }) {
  const [failed, setFailed] = useState(!src);
  return (
    <span className={styles.thumb}>
      {failed ? (
        <span className={styles.thumbMissing} title="No photo yet">
          <MdHideImage aria-hidden="true" />
          <span className="sr-only">No photo yet</span>
        </span>
      ) : (
        <Image src={src} alt="" fill sizes="56px" onError={() => setFailed(true)} />
      )}
    </span>
  );
}
