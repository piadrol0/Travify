import { z } from "zod";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./password.js";
import { CART_MAX_QUANTITY, MESSAGE_TOPICS, PRODUCT_ICONS } from "./constants.js";

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

const LANDSCAPE_VALUES = ["BEACH", "MOUNTAIN", "LAKE", "ISLAND", "FJORD", "COASTLINE", "CITY", "COUNTRYSIDE"];
const CATEGORY_VALUES = ["TRAVELING", "CULTURE", "GUIDES"];
const STATUS_VALUES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
const ROLE_VALUES = ["USER", "EDITOR", "ADMIN"];
const PRODUCT_CATEGORY_VALUES = ["BAGS", "WATER", "ON_THE_ROAD"];
const ORDER_STATUS_VALUES = ["PENDING", "CONFIRMED", "SHIPPED", "CANCELLED"];
const PRODUCT_ICON_VALUES = PRODUCT_ICONS.map((i) => i.value);
const MESSAGE_TOPIC_VALUES = MESSAGE_TOPICS.map((t) => t.value);

/** Trim strings; turn empty strings into undefined so `.optional()` works with HTML forms. */
const emptyToUndefined = (v) => {
  if (typeof v !== "string") return v;
  const t = v.trim();
  return t === "" ? undefined : t;
};

const text = (min, max, label) => {
  let schema = z.string({ error: `${label} is required.` }).trim().min(1, `${label} is required.`);
  if (min > 1) schema = schema.min(min, `${label} must be at least ${min} characters.`);
  return schema.max(max, `${label} must be at most ${max} characters.`);
};

const optionalText = (max, label) =>
  z.preprocess(emptyToUndefined, z.string().max(max, `${label} must be at most ${max} characters.`).optional());

const optionalInt = (min, max, label) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: `${label} must be a number.` })
      .int(`${label} must be a whole number.`)
      .min(min, `${label} must be at least ${min}.`)
      .max(max, `${label} must be at most ${max}.`)
      .optional()
  );

/** Textarea with one entry per line → trimmed, non-empty string array. */
const lines = (maxItems, maxLen, label) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v.split(/\r?\n/).map((x) => x.trim()).filter(Boolean) : []),
    z
      .array(z.string().max(maxLen, `Each ${label} line must be at most ${maxLen} characters.`))
      .max(maxItems, `Add at most ${maxItems} ${label} lines.`)
  );

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

export const emailField = z
  .string({ error: "Email is required." })
  .trim()
  .toLowerCase()
  .min(1, "Email is required.")
  .max(254, "Email is too long.")
  .pipe(z.email("Enter a valid email address."));

const httpsUrl = (label) =>
  z.preprocess(
    emptyToUndefined,
    z
      .url({ protocol: /^https$/, error: `${label} must be a valid https:// URL.` })
      .max(300, `${label} is too long.`)
      .optional()
  );

const slugField = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .max(80, "Slug must be at most 80 characters.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only.")
    .optional()
);

const isoDate = (label) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, `${label} is required.`)
    .refine((v) => !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime()), `${label} is not a valid date.`);

/** Convert FormData into a plain object (first value per key; files are skipped). */
export function formToObject(formData) {
  const out = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$ACTION")) continue;
    if (typeof value !== "string") continue;
    if (!(key in out)) out[key] = value;
  }
  return out;
}

/** Map a ZodError to `{ field: "first message" }`. */
export function toFieldErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path[0] ?? "form";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

/** Validate FormData against a schema. */
export function parseForm(schema, formData) {
  const values = formToObject(formData);
  const result = schema.safeParse(values);
  if (!result.success) {
    return { success: false, fieldErrors: toFieldErrors(result.error), values };
  }
  return { success: true, data: result.data, values };
}

// ---------------------------------------------------------------
// Auth
// ---------------------------------------------------------------

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: "Password is required." }).min(1, "Password is required.").max(PASSWORD_MAX_LENGTH),
  next: z.string().max(300).optional(),
});

export const passwordField = z
  .string({ error: "Password is required." })
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`)
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Use at least one letter and one number.");

export const signupSchema = z
  .object({
    name: text(2, 80, "Name"),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string({ error: "Please confirm your password." }),
    next: z.string().max(300).optional(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: passwordField,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

// ---------------------------------------------------------------
// Public forms
// ---------------------------------------------------------------

export function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

export const bookingSchema = z
  .object({
    kind: z.enum(["destination", "stay"], { error: "Choose what you want to book." }),
    itemId: text(1, 40, "Booking item"),
    fullName: text(2, 100, "Full name"),
    email: emailField,
    phone: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .regex(/^[+()\d\s-]{6,30}$/, "Enter a valid phone number.")
        .optional()
    ),
    travelDate: isoDate("Travel date"),
    guests: z.coerce
      .number({ error: "Guests must be a number." })
      .int("Guests must be a whole number.")
      .min(1, "At least 1 guest.")
      .max(20, "For groups larger than 20, please contact us."),
    nights: optionalInt(1, 60, "Nights"),
    message: optionalText(1000, "Message"),
  })
  .superRefine((v, ctx) => {
    const today = todayUtc();
    if (v.travelDate < today) {
      ctx.addIssue({ code: "custom", path: ["travelDate"], message: "Travel date cannot be in the past." });
    }
    const max = new Date();
    max.setUTCFullYear(max.getUTCFullYear() + 2);
    if (v.travelDate > max.toISOString().slice(0, 10)) {
      ctx.addIssue({ code: "custom", path: ["travelDate"], message: "Bookings open up to two years ahead." });
    }
    if (v.kind === "stay" && !v.nights) {
      ctx.addIssue({ code: "custom", path: ["nights"], message: "Number of nights is required." });
    }
  });

export const subscribeSchema = z.object({ email: emailField });

// ---------------------------------------------------------------
// Shop & contact
// ---------------------------------------------------------------

const optionalPhone = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .regex(/^[+()\d\s-]{6,30}$/, "Enter a valid phone number.")
    .optional()
);

const quantity = (min) =>
  z.coerce
    .number({ error: "Quantity must be a number." })
    .int("Quantity must be a whole number.")
    .min(min, `Quantity must be at least ${min}.`)
    .max(CART_MAX_QUANTITY, `You can order up to ${CART_MAX_QUANTITY} of each item.`);

/** "Add to cart" from the shop. */
export const addToCartSchema = z.object({
  productId: text(1, 40, "Product"),
  quantity: quantity(1),
});

/** Quantity change in the cart; 0 removes the line. */
export const cartQuantitySchema = z.object({
  productId: text(1, 40, "Product"),
  quantity: quantity(0),
});

/** Checkout details for a shop order request. */
export const orderSchema = z.object({
  fullName: text(2, 100, "Full name"),
  email: emailField,
  phone: optionalPhone,
  address: text(10, 400, "Delivery address"),
  note: optionalText(1000, "Note"),
});

/** Message from the contact page. */
export const messageSchema = z.object({
  topic: z.enum(MESSAGE_TOPIC_VALUES, { error: "Choose what your message is about." }),
  name: text(2, 100, "Name"),
  email: emailField,
  reference: z.preprocess(
    (v) => emptyToUndefined(v)?.toUpperCase(),
    z
      .string()
      .regex(/^(TRV|ORD)-[2-9A-HJ-NP-Z]{6}$/, "Use the reference from your confirmation, for example TRV-7KQ2M9.")
      .optional()
  ),
  body: text(10, 3000, "Message"),
});

// ---------------------------------------------------------------
// Admin forms
// ---------------------------------------------------------------

export const destinationSchema = z.object({
  title: text(3, 120, "Title"),
  slug: slugField,
  location: text(2, 80, "Location"),
  country: text(2, 80, "Country"),
  landscape: z.enum(LANDSCAPE_VALUES, { error: "Choose a landscape type." }),
  summary: text(10, 300, "Summary"),
  description: text(20, 10000, "Description"),
  highlights: lines(12, 140, "highlight"),
  priceFrom: optionalInt(0, 1000000, "Price"),
  durationDays: optionalInt(1, 365, "Duration"),
  imageAlt: optionalText(150, "Image description"),
  featured: checkbox,
  published: checkbox,
  sortOrder: z.preprocess((v) => emptyToUndefined(v) ?? "0", z.coerce.number().int().min(-1000).max(1000)),
});

export const staySchema = z.object({
  code: z
    .string({ error: "Code is required." })
    .trim()
    .min(1, "Code is required.")
    .max(10, "Code must be at most 10 characters.")
    .regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers and hyphens only."),
  slug: slugField,
  name: text(2, 100, "Name"),
  location: text(2, 100, "Location"),
  description: text(10, 300, "Summary"),
  details: optionalText(5000, "Description"),
  amenities: lines(16, 60, "amenity"),
  maxGuests: optionalInt(1, 50, "Maximum guests"),
  pricePerNight: optionalInt(0, 100000, "Price per night"),
  imageAlt: optionalText(150, "Image description"),
  published: checkbox,
  sortOrder: z.preprocess((v) => emptyToUndefined(v) ?? "0", z.coerce.number().int().min(-1000).max(1000)),
});

export const postSchema = z.object({
  title: text(3, 160, "Title"),
  slug: slugField,
  excerpt: text(10, 300, "Excerpt"),
  content: text(20, 50000, "Content"),
  category: z.enum(CATEGORY_VALUES, { error: "Choose a category." }),
  authorName: optionalText(80, "Author"),
  imageAlt: optionalText(150, "Image description"),
  published: checkbox,
  publishedAt: isoDate("Publish date"),
});

export const testimonialSchema = z.object({
  quote: text(10, 500, "Quote"),
  author: text(2, 80, "Author"),
  role: optionalText(80, "Role"),
  rating: z.coerce
    .number({ error: "Rating must be a number." })
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5.")
    .refine((v) => Number.isInteger(v * 2), "Use steps of 0.5."),
  published: checkbox,
  sortOrder: z.preprocess((v) => emptyToUndefined(v) ?? "0", z.coerce.number().int().min(-1000).max(1000)),
});

export const productSchema = z.object({
  slug: slugField,
  name: text(2, 100, "Name"),
  category: z.enum(PRODUCT_CATEGORY_VALUES, { error: "Choose a category." }),
  price: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: "Price is required." })
      .int("Price must be a whole number of dollars.")
      .min(1, "Price must be at least $1.")
      .max(100000, "Price must be at most $100,000.")
  ),
  summary: text(10, 200, "Summary"),
  details: lines(12, 120, "detail"),
  icon: z.enum(PRODUCT_ICON_VALUES, { error: "Choose an icon." }),
  imageAlt: optionalText(150, "Image description"),
  inStock: checkbox,
  published: checkbox,
  sortOrder: z.preprocess((v) => emptyToUndefined(v) ?? "0", z.coerce.number().int().min(-1000).max(1000)),
});

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES, { error: "Choose a status." }),
  adminNote: optionalText(2000, "Internal note"),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(STATUS_VALUES, { error: "Choose a status." }),
  adminNote: optionalText(2000, "Internal note"),
});

export const settingsSchema = z.object({
  contactEmail: emailField,
  contactPhone: text(3, 40, "Phone"),
  contactAddress: text(2, 120, "Address"),
  facebookUrl: httpsUrl("Facebook URL"),
  twitterUrl: httpsUrl("X / Twitter URL"),
  instagramUrl: httpsUrl("Instagram URL"),
  linkedinUrl: httpsUrl("LinkedIn URL"),
});

export const userCreateSchema = z.object({
  name: text(2, 80, "Name"),
  email: emailField,
  role: z.enum(ROLE_VALUES, { error: "Choose a role." }),
  password: passwordField,
});

export const userUpdateSchema = z.object({
  name: text(2, 80, "Name"),
  role: z.enum(ROLE_VALUES, { error: "Choose a role." }),
  isActive: checkbox,
  newPassword: z.preprocess(emptyToUndefined, passwordField.optional()),
});

export const profileSchema = z.object({ name: text(2, 80, "Name") });

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string({ error: "Please confirm your password." }),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });
