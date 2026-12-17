import Image from "next/image";
import {
  PiBackpack,
  PiBaseballCap,
  PiCompass,
  PiDropHalf,
  PiFirstAidKit,
  PiGoggles,
  PiMapTrifold,
  PiPlug,
  PiSunglasses,
  PiTowel,
  PiUmbrella,
} from "react-icons/pi";
import { TbBottle } from "react-icons/tb";
import styles from "./Shop.module.css";

const ICONS = {
  backpack: PiBackpack,
  drybag: PiDropHalf,
  bottle: TbBottle,
  mask: PiGoggles,
  towel: PiTowel,
  hat: PiBaseballCap,
  map: PiMapTrifold,
  umbrella: PiUmbrella,
  sunglasses: PiSunglasses,
  "first-aid": PiFirstAidKit,
  plug: PiPlug,
  compass: PiCompass,
};

const TINTS = { BAGS: styles.tintBags, WATER: styles.tintWater, ON_THE_ROAD: styles.tintRoad };

/** The product photo, or a drawn stand-in on a category colour until a photo is uploaded. */
export default function ProductTile({ product, sizes = "(max-width: 640px) 88vw, (max-width: 1100px) 46vw, 400px", priority = false, className = "" }) {
  if (product.image) {
    return (
      <div className={`${styles.tile} ${className}`}>
        <Image src={product.image} alt={product.imageAlt || ""} fill sizes={sizes} preload={priority} className={styles.tileImg} />
      </div>
    );
  }
  const Icon = ICONS[product.icon] || PiBackpack;
  return (
    <div className={`${styles.tile} ${TINTS[product.category] || ""} ${className}`}>
      <Icon aria-hidden="true" className={styles.tileIcon} />
    </div>
  );
}
