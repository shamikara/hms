-- The resort's standing a la carte menu: items with fixed prices, grouped by
-- category, edited in Admin > Menus. Separate from the day-by-day Dish list.
CREATE TABLE IF NOT EXISTS "AlaCarteItem" (
  "id"          TEXT NOT NULL,
  "propertyId"  TEXT NOT NULL,
  "category"    TEXT NOT NULL,
  "name"        TEXT NOT NULL,
  "description" TEXT,
  "price"       DECIMAL(19,4) NOT NULL,
  "vegetarian"  BOOLEAN NOT NULL DEFAULT false,
  "spicy"       BOOLEAN NOT NULL DEFAULT false,
  "available"   BOOLEAN NOT NULL DEFAULT true,
  "sortOrder"   INTEGER NOT NULL DEFAULT 0,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "archivedAt"  TIMESTAMP(3),
  CONSTRAINT "AlaCarteItem_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AlaCarteItem_propertyId_archivedAt_idx" ON "AlaCarteItem"("propertyId", "archivedAt");
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'AlaCarteItem_propertyId_fkey') THEN
  ALTER TABLE "AlaCarteItem" ADD CONSTRAINT "AlaCarteItem_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE RESTRICT ON UPDATE CASCADE; END IF; END $$;
