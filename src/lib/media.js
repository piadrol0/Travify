import "server-only";
import { prisma } from "./db.js";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const SIGNATURES = [
  { mime: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/png", test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: "image/gif", test: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 },
  {
    mime: "image/webp",
    test: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
  {
    mime: "image/avif",
    test: (b) => b.toString("ascii", 4, 8) === "ftyp" && ["avif", "avis"].includes(b.toString("ascii", 8, 12)),
  },
];

/** Detect the real image type from magic bytes (the browser-provided type is not trusted). SVG is rejected. */
export function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  return SIGNATURES.find((s) => s.test(buffer))?.mime || null;
}

export function isUploadedFile(value) {
  return Boolean(value && typeof value === "object" && typeof value.arrayBuffer === "function" && value.size > 0);
}

/**
 * Validate and store an uploaded image. Returns `{ url }` or `{ error }`.
 */
export async function saveImageUpload(file, uploadedById) {
  if (!isUploadedFile(file)) return { error: "No file uploaded." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "Images must be 5 MB or smaller." };
  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = detectImageType(buffer);
  if (!mimeType) return { error: "Upload a JPEG, PNG, WebP, AVIF or GIF image." };
  const filename = String(file.name || "image").replace(/[^\w.-]+/g, "_").slice(0, 120);
  const media = await prisma.media.create({
    data: { filename, mimeType, size: buffer.length, data: buffer, uploadedById: uploadedById || null },
    select: { id: true },
  });
  return { url: `/api/media/${media.id}` };
}

/** Delete an uploaded image if the URL points to the media store. */
export async function deleteMediaByUrl(url) {
  const match = /^\/api\/media\/([a-z0-9]+)$/i.exec(url || "");
  if (!match) return;
  await prisma.media.deleteMany({ where: { id: match[1] } });
}
