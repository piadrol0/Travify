export type Product = {
  slug: string;
  name: string;
  /** Price in US dollars. */
  price: number;
  category: "Bags" | "Water" | "On the road";
  icon: "backpack" | "drybag" | "bottle" | "goggles" | "towel" | "hat" | "map" | "umbrella";
  summary: string;
  details: string[];
};

export const products: Product[] = [
  {
    slug: "cabin-backpack-40l",
    name: "Cabin backpack, 40 litres",
    price: 119,
    category: "Bags",
    icon: "backpack",
    summary: "Opens flat like a suitcase and fits most airlines' cabin limits.",
    details: ["55 × 35 × 20 cm", "Recycled polyester", "Padded laptop sleeve", "Hip belt tucks away"],
  },
  {
    slug: "roll-top-dry-bag",
    name: "Roll-top dry bag, 10 litres",
    price: 24,
    category: "Water",
    icon: "drybag",
    summary: "Keeps a phone, a towel and a dry shirt safe on any boat.",
    details: ["Welded seams", "Floats when sealed", "Shoulder strap included"],
  },
  {
    slug: "steel-water-bottle",
    name: "Steel water bottle, 750 ml",
    price: 29,
    category: "On the road",
    icon: "bottle",
    summary: "Cold for a day on the beach, hot for a morning on the fjord.",
    details: ["Double-walled stainless steel", "Leakproof lid", "Fits a backpack side pocket"],
  },
  {
    slug: "snorkel-mask",
    name: "Snorkel and mask set",
    price: 45,
    category: "Water",
    icon: "goggles",
    summary: "A soft silicone mask that seals well, so you spend less time clearing it.",
    details: ["Tempered glass", "Adjustable strap", "Mesh carry bag"],
  },
  {
    slug: "quick-dry-towel",
    name: "Quick-dry towel",
    price: 22,
    category: "Water",
    icon: "towel",
    summary: "Dries in an hour and rolls up to the size of a water bottle.",
    details: ["80 × 150 cm", "Recycled microfibre", "Hanging loop"],
  },
  {
    slug: "sun-hat",
    name: "Wide-brim sun hat",
    price: 34,
    category: "On the road",
    icon: "hat",
    summary: "Shade for your neck, and a chin cord for windy decks.",
    details: ["UPF 50+", "Crushable brim", "One size, adjustable"],
  },
  {
    slug: "trail-map-case",
    name: "Waterproof map case",
    price: 16,
    category: "On the road",
    icon: "map",
    summary: "For paper maps, passports and everything else that hates rain.",
    details: ["A5 window on both sides", "Double zip seal", "Neck cord"],
  },
  {
    slug: "travel-umbrella",
    name: "Windproof travel umbrella",
    price: 31,
    category: "On the road",
    icon: "umbrella",
    summary: "Small enough to forget about, until you need it in Paris.",
    details: ["28 cm when folded", "Vented canopy", "Automatic open and close"],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
