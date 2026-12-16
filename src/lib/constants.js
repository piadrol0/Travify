// Client-safe constants shared by the site and the admin panel.

export const LANDSCAPES = [
  { value: "BEACH", label: "Beach" },
  { value: "MOUNTAIN", label: "Mountain" },
  { value: "LAKE", label: "Lake" },
  { value: "ISLAND", label: "Island" },
  { value: "FJORD", label: "Fjord" },
  { value: "COASTLINE", label: "Coastline" },
  { value: "CITY", label: "City" },
  { value: "COUNTRYSIDE", label: "Countryside" },
];

export const POST_CATEGORIES = [
  { value: "TRAVELING", label: "Traveling", slug: "traveling" },
  { value: "CULTURE", label: "Culture", slug: "culture" },
  { value: "GUIDES", label: "Guides", slug: "guides" },
];

export const BOOKING_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" },
];

export const ROLES = [
  { value: "USER", label: "Traveller" },
  { value: "EDITOR", label: "Editor" },
  { value: "ADMIN", label: "Administrator" },
];

export const DESTINATION_SORTS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
  { value: "newest", label: "Newest" },
];

const toMap = (list) => Object.fromEntries(list.map((i) => [i.value, i.label]));
export const LANDSCAPE_LABELS = toMap(LANDSCAPES);
export const CATEGORY_LABELS = toMap(POST_CATEGORIES);
export const STATUS_LABELS = toMap(BOOKING_STATUSES);
export const ROLE_LABELS = toMap(ROLES);

export function categoryFromSlug(slug) {
  return POST_CATEGORIES.find((c) => c.slug === String(slug || "").toLowerCase())?.value || null;
}
export function categorySlug(value) {
  return POST_CATEGORIES.find((c) => c.value === value)?.slug || "traveling";
}
