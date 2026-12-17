// Idempotent seed: safe to run multiple times. Content tables are only filled when empty.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword, PASSWORD_MIN_LENGTH } from "../src/lib/password.js";
import { settings, destinations, stays, posts, testimonials, products } from "./seed-data.mjs";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "Travify Admin").trim();
  if (!email || !password) {
    console.warn("! ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin account created. Use `npm run admin:create` later.");
    return;
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must be at least ${PASSWORD_MIN_LENGTH} characters.`);
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`= Admin ${email} already exists (left unchanged).`);
    return;
  }
  await prisma.user.create({ data: { email, name, role: "ADMIN", passwordHash: await hashPassword(password) } });
  console.log(`+ Created admin ${email}`);
}

async function seedIfEmpty(label, delegate, rows, map = (r) => r) {
  const count = await delegate.count();
  if (count > 0) {
    console.log(`= ${label}: ${count} existing rows, skipped.`);
    return;
  }
  for (const row of rows) await delegate.create({ data: map(row) });
  console.log(`+ ${label}: ${rows.length} rows.`);
}

/**
 * Fill fields added in later migrations (highlights, stay details) on rows that were
 * seeded earlier, without overwriting anything edited in the admin panel.
 */
async function backfillNewFields() {
  let updated = 0;
  for (const d of destinations) {
    const res = await prisma.destination.updateMany({
      where: { slug: d.slug, highlights: { isEmpty: true } },
      data: { highlights: d.highlights },
    });
    updated += res.count;
  }
  for (const st of stays) {
    const res = await prisma.stay.updateMany({
      where: { code: st.code, details: "" },
      data: { details: st.details, amenities: st.amenities, maxGuests: st.maxGuests },
    });
    updated += res.count;
  }
  if (updated) console.log(`+ Backfilled new fields on ${updated} existing rows.`);
}

/**
 * Photos replaced in the 2026 redesign. Rows that still show one of these seeded images
 * switch to the new photo; images changed in the admin panel are left untouched.
 */
const RETIRED_IMAGES = [
  "/images/stays/hotel-senggigi.jpg",
  "/images/stays/island-villa.jpg",
  "/images/stays/surf-lodge.jpg",
  "/images/blog/zanzibar-dhow.jpg",
  "/images/destinations/golden-coast.jpg",
];

async function upgradeSeedPhotos() {
  let updated = 0;
  for (const st of stays) {
    const res = await prisma.stay.updateMany({
      where: { slug: st.slug, image: { in: RETIRED_IMAGES, not: st.image } },
      data: { image: st.image, imageAlt: st.imageAlt },
    });
    updated += res.count;
  }
  for (const p of posts) {
    const res = await prisma.post.updateMany({
      where: { slug: p.slug, image: { in: RETIRED_IMAGES, not: p.image } },
      data: { image: p.image, imageAlt: p.imageAlt },
    });
    updated += res.count;
  }
  if (updated) console.log(`+ Updated photos on ${updated} existing rows.`);
}

async function main() {
  await prisma.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...settings } });
  console.log("+ Site settings ready.");
  await seedAdmin();
  await seedIfEmpty("Destinations", prisma.destination, destinations);
  await seedIfEmpty("Stays", prisma.stay, stays);
  await seedIfEmpty("Posts", prisma.post, posts, (p) => ({ ...p, publishedAt: new Date(p.publishedAt) }));
  await seedIfEmpty("Testimonials", prisma.testimonial, testimonials);
  await seedIfEmpty("Products", prisma.product, products);
  await backfillNewFields();
  await upgradeSeedPhotos();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
