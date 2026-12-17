// Idempotent seed: safe to run multiple times. Content tables are only filled when empty;
// content updates (new destinations) are added once per database.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword, PASSWORD_MIN_LENGTH } from "../src/lib/password.js";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { settings, destinations, stays, posts, testimonials, products } from "./seed-data.mjs";
import { addedDestinations, CONTENT_UPDATE_ID } from "./seed-destinations-2026-12.mjs";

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

const PUBLIC_DIR = fileURLToPath(new URL("../public/", import.meta.url));
const hasPhoto = (src) => existsSync(PUBLIC_DIR + src.replace(/^\//, ""));

/**
 * Content updates add destinations once per database. An entry in the activity log marks the
 * update as applied, so a destination deleted in the admin panel later is never added again.
 * A destination whose photo is not in public/ yet is added as a draft; once the photo is there,
 * the next seed run publishes it, unless someone has edited it in the admin panel since.
 */
async function addContentUpdate() {
  const marker = { action: "seed.content-update", entity: "Destination", entityId: CONTENT_UPDATE_ID };
  const applied = await prisma.auditLog.findFirst({ where: marker, select: { id: true } });
  if (!applied) {
    const slugs = addedDestinations.map((d) => d.slug);
    const taken = new Set((await prisma.destination.findMany({ where: { slug: { in: slugs } }, select: { slug: true } })).map((d) => d.slug));
    const rows = addedDestinations.filter((d) => !taken.has(d.slug)).map((d) => ({ ...d, published: hasPhoto(d.image) }));
    const drafts = rows.filter((d) => !d.published).length;
    await prisma.$transaction([
      prisma.destination.createMany({ data: rows }),
      prisma.auditLog.create({
        data: { ...marker, summary: `Added ${rows.length} destinations from the December 2026 content update${drafts ? ` (${drafts} drafts waiting for photos)` : ""}` },
      }),
    ]);
    console.log(`+ Content update ${CONTENT_UPDATE_ID}: ${rows.length} destinations${drafts ? `, ${drafts} as drafts until their photos are added` : ""}.`);
    return;
  }

  const drafts = await prisma.destination.findMany({
    where: { slug: { in: addedDestinations.map((d) => d.slug) }, published: false },
    select: { id: true, slug: true, image: true },
  });
  const seeded = new Map(addedDestinations.map((d) => [d.slug, d.image]));
  const ready = drafts.filter((d) => d.image === seeded.get(d.slug) && hasPhoto(d.image));
  if (!ready.length) return;
  const edited = new Set(
    (await prisma.auditLog.findMany({ where: { entity: "Destination", entityId: { in: ready.map((d) => d.id) } }, select: { entityId: true } })).map((e) => e.entityId)
  );
  const publish = ready.filter((d) => !edited.has(d.id));
  if (!publish.length) return;
  await prisma.destination.updateMany({ where: { id: { in: publish.map((d) => d.id) } }, data: { published: true } });
  console.log(`+ Published ${publish.length} destination${publish.length === 1 ? "" : "s"} whose photos are now in place.`);
}

async function main() {
  await prisma.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...settings } });
  console.log("+ Site settings ready.");
  await seedAdmin();
  await seedIfEmpty("Destinations", prisma.destination, destinations);
  await addContentUpdate();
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
