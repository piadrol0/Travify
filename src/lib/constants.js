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

export const PRODUCT_CATEGORIES = [
  { value: "BAGS", label: "Bags", slug: "bags" },
  { value: "WATER", label: "On the water", slug: "water" },
  { value: "ON_THE_ROAD", label: "On the road", slug: "on-the-road" },
];

/** Icons for product tiles without a photo (see components/shop/ProductTile.js). */
export const PRODUCT_ICONS = [
  { value: "backpack", label: "Backpack" },
  { value: "drybag", label: "Dry bag" },
  { value: "bottle", label: "Bottle" },
  { value: "mask", label: "Snorkel mask" },
  { value: "towel", label: "Towel" },
  { value: "hat", label: "Hat" },
  { value: "map", label: "Map" },
  { value: "umbrella", label: "Umbrella" },
  { value: "sunglasses", label: "Sunglasses" },
  { value: "first-aid", label: "First aid kit" },
  { value: "plug", label: "Plug adapter" },
  { value: "compass", label: "Compass" },
];

export const ORDER_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "CANCELLED", label: "Cancelled" },
];

export const MESSAGE_TOPICS = [
  { value: "trip", label: "Planning a trip" },
  { value: "booking", label: "A booking I made" },
  { value: "order", label: "A shop order" },
  { value: "other", label: "Something else" },
];

/** Shop cart limits (the cart lives in a cookie, see src/lib/cart.js). */
export const CART_MAX_LINES = 20;
export const CART_MAX_QUANTITY = 10;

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
export const PRODUCT_CATEGORY_LABELS = toMap(PRODUCT_CATEGORIES);
export const ORDER_STATUS_LABELS = toMap(ORDER_STATUSES);
export const MESSAGE_TOPIC_LABELS = toMap(MESSAGE_TOPICS);

export function categoryFromSlug(slug) {
  return POST_CATEGORIES.find((c) => c.slug === String(slug || "").toLowerCase())?.value || null;
}
export function productCategoryFromSlug(slug) {
  return PRODUCT_CATEGORIES.find((c) => c.slug === String(slug || "").toLowerCase())?.value || null;
}
export function productCategorySlug(value) {
  return PRODUCT_CATEGORIES.find((c) => c.value === value)?.slug || "";
}
export function categorySlug(value) {
  return POST_CATEGORIES.find((c) => c.value === value)?.slug || "traveling";
}
