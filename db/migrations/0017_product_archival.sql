ALTER TABLE "products" ADD COLUMN "is_archived" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
-- Preserve the archive classification used before the explicit status existed.
UPDATE "products"
SET "is_archived" = true
WHERE NOT EXISTS (
  SELECT 1 FROM jsonb_array_elements("pricing_config") AS size_price
  WHERE size_price ->> 'isVisible' = 'true'
    AND (size_price ->> 'basePrice')::numeric > 0
);
