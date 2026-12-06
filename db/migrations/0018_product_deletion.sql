ALTER TABLE "order_item" DROP CONSTRAINT "order_item_product_id_products_id_fk";
--> statement-breakpoint
ALTER TABLE "order_item" ALTER COLUMN "product_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;