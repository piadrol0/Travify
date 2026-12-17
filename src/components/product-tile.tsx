import {
  PiBackpack,
  PiBaseballCap,
  PiBeerBottle,
  PiDropHalf,
  PiGoggles,
  PiMapTrifold,
  PiTowel,
  PiUmbrella,
} from "react-icons/pi";
import type { Product } from "@/content/products";

const icons: Record<Product["icon"], typeof PiBackpack> = {
  backpack: PiBackpack,
  drybag: PiDropHalf,
  bottle: PiBeerBottle,
  goggles: PiGoggles,
  towel: PiTowel,
  hat: PiBaseballCap,
  map: PiMapTrifold,
  umbrella: PiUmbrella,
};

const colors: Record<Product["category"], string> = {
  Bags: "bg-sand",
  Water: "bg-shallows",
  "On the road": "bg-foam",
};

/** A drawn stand-in until there are product photos. */
export function ProductTile({ product, className = "" }: { product: Product; className?: string }) {
  const Icon = icons[product.icon];
  return (
    <div className={`grid place-items-center rounded-2xl text-lagoon ${colors[product.category]} ${className}`}>
      <Icon aria-hidden="true" className="size-[45%]" />
    </div>
  );
}
