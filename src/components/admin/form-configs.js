// Field definitions for admin forms (serialisable; passed from server pages to <AdminForm>).
import { LANDSCAPES, POST_CATEGORIES, ROLES } from "@/lib/constants";

export const destinationFields = [
  { name: "title", label: "Title", required: true, maxLength: 120, span: 2 },
  { name: "location", label: "Location", required: true, maxLength: 80, placeholder: "e.g. Hallstatt" },
  { name: "country", label: "Country", required: true, maxLength: 80, placeholder: "e.g. Austria" },
  { name: "landscape", label: "Landscape type", type: "select", required: true, options: LANDSCAPES, placeholderOption: "Choose…" },
  {
    name: "slug",
    label: "URL slug",
    maxLength: 80,
    hint: "Leave empty to generate it from the title.",
    placeholder: "hallstatt-lakeside-village",
  },
  { name: "priceFrom", label: "Price from (USD per person)", type: "number", min: 0, max: 1000000, step: 1 },
  { name: "durationDays", label: "Duration (days)", type: "number", min: 1, max: 365, step: 1 },
  { name: "summary", label: "Card summary", type: "textarea", rows: 3, required: true, maxLength: 300, span: 2, hint: "Shown on cards and in search results (max 300 characters)." },
  { name: "description", label: "Full description", type: "textarea", rows: 9, required: true, maxLength: 10000, span: 2, hint: "Separate paragraphs with an empty line." },
  { name: "image", label: "Cover image", type: "image", required: true },
  { name: "imageAlt", label: "Image description (alt text)", maxLength: 150, span: 2 },
  { name: "sortOrder", label: "Sort order", type: "number", min: -1000, max: 1000, step: 1, hint: "Lower numbers appear first." },
  { name: "featured", label: "Featured", type: "checkbox", hint: "Show in “Recommended Destination” on the home page." },
  { name: "published", label: "Published", type: "checkbox", hint: "Visible on the website.", defaultChecked: true },
];

export const stayFields = [
  { name: "name", label: "Name", required: true, maxLength: 100 },
  { name: "code", label: "Catalogue code", required: true, maxLength: 10, placeholder: "005", hint: "Shown on the card as “-005”." },
  { name: "location", label: "Location", required: true, maxLength: 100, span: 2 },
  { name: "description", label: "Description", type: "textarea", rows: 3, required: true, maxLength: 500, span: 2 },
  { name: "pricePerNight", label: "Price per night (USD)", type: "number", min: 0, max: 100000, step: 1 },
  { name: "sortOrder", label: "Sort order", type: "number", min: -1000, max: 1000, step: 1 },
  { name: "image", label: "Photo", type: "image", required: true },
  { name: "imageAlt", label: "Image description (alt text)", maxLength: 150, span: 2 },
  { name: "published", label: "Published", type: "checkbox", hint: "Show in “Top Stay Picks”.", defaultChecked: true },
];

export const postFields = [
  { name: "title", label: "Title", required: true, maxLength: 160, span: 2 },
  { name: "category", label: "Category", type: "select", required: true, options: POST_CATEGORIES },
  { name: "publishedAt", label: "Publish date", type: "date", required: true },
  { name: "slug", label: "URL slug", maxLength: 80, hint: "Leave empty to generate it from the title." },
  { name: "authorName", label: "Author", maxLength: 80 },
  { name: "excerpt", label: "Excerpt", type: "textarea", rows: 3, required: true, maxLength: 300, span: 2 },
  { name: "content", label: "Content", type: "textarea", rows: 14, required: true, maxLength: 50000, span: 2, hint: "Plain text. Separate paragraphs with an empty line." },
  { name: "image", label: "Cover image", type: "image", required: true },
  { name: "imageAlt", label: "Image description (alt text)", maxLength: 150, span: 2 },
  { name: "published", label: "Published", type: "checkbox", hint: "Posts with a future date go live on that date.", defaultChecked: true },
];

export const testimonialFields = [
  { name: "quote", label: "Quote", type: "textarea", rows: 4, required: true, maxLength: 500, span: 2 },
  { name: "author", label: "Author", required: true, maxLength: 80 },
  { name: "role", label: "Role / label", maxLength: 80, placeholder: "Guest" },
  { name: "rating", label: "Rating (1–5)", type: "number", min: 1, max: 5, step: 0.5, required: true },
  { name: "sortOrder", label: "Sort order", type: "number", min: -1000, max: 1000, step: 1 },
  { name: "avatar", label: "Avatar", type: "image", required: false },
  { name: "published", label: "Published", type: "checkbox", defaultChecked: true },
];

export const settingsFields = [
  { name: "contactEmail", label: "Contact email", type: "email", required: true, maxLength: 254 },
  { name: "contactPhone", label: "Phone", required: true, maxLength: 40 },
  { name: "contactAddress", label: "Address", required: true, maxLength: 120, span: 2 },
  { name: "facebookUrl", label: "Facebook URL", type: "url", maxLength: 300, placeholder: "https://facebook.com/…" },
  { name: "twitterUrl", label: "X / Twitter URL", type: "url", maxLength: 300, placeholder: "https://x.com/…" },
  { name: "instagramUrl", label: "Instagram URL", type: "url", maxLength: 300, placeholder: "https://instagram.com/…" },
  { name: "linkedinUrl", label: "LinkedIn URL", type: "url", maxLength: 300, placeholder: "https://linkedin.com/…" },
];

export const userCreateFields = [
  { name: "name", label: "Name", required: true, maxLength: 80 },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 254 },
  { name: "role", label: "Role", type: "select", required: true, options: ROLES },
  { name: "password", label: "Temporary password", type: "password", required: true, maxLength: 128, autoComplete: "new-password", hint: "At least 10 characters with a letter and a number. Share it securely." },
];

export const userEditFields = [
  { name: "name", label: "Name", required: true, maxLength: 80 },
  { name: "role", label: "Role", type: "select", required: true, options: ROLES },
  { name: "newPassword", label: "Reset password", type: "password", maxLength: 128, autoComplete: "new-password", hint: "Leave empty to keep the current password." },
  { name: "isActive", label: "Account active", type: "checkbox", hint: "Inactive users cannot sign in. Changes sign the user out everywhere." },
];
