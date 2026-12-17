-- Destination highlights ("What's included" bullet points)
ALTER TABLE "Destination" ADD COLUMN "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Stay pages: slug, long description, amenities and capacity
ALTER TABLE "Stay" ADD COLUMN "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "details" TEXT NOT NULL DEFAULT '',
ADD COLUMN "maxGuests" INTEGER,
ADD COLUMN "slug" TEXT;

-- Backfill slugs for existing stays from their name (code appended only when two names collide)
WITH base AS (
  SELECT "id", "code",
         trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g')) AS s,
         row_number() OVER (PARTITION BY trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g')) ORDER BY "createdAt") AS n
  FROM "Stay"
)
UPDATE "Stay" AS st
SET "slug" = CASE WHEN base.n = 1 AND base.s <> '' THEN base.s
                  ELSE trim(both '-' from base.s || '-' || lower(regexp_replace(base."code", '[^A-Za-z0-9]+', '-', 'g'))) END
FROM base
WHERE st."id" = base."id";

ALTER TABLE "Stay" ALTER COLUMN "slug" SET NOT NULL;

CREATE UNIQUE INDEX "Stay_slug_key" ON "Stay"("slug");
