# Product variants and size pricing

The application uses the schema through `0010_noisy_lizard`: shared product details and `pricing_config` live in `products`; colors, banner images, and galleries live in `product_varient` linked by `product_id`. The database spelling `product_varient` is intentionally retained.

## Admin

Open `/admin/products/create` or edit a product from `/admin`. Each product has:

- One pricing row for each size in `const/globalConstants.ts` (`SIZES`). `basePrice` is the selling price in whole rupees. Hidden sizes are not purchasable. Visible sizes require a positive price. `strikethroughPrice` is optional and shown crossed out only if higher than the selling price.
- One or more color variants. Each needs a color and a banner image; gallery images are optional. You can upload images, edit a variant without changing its ID, add variants, or remove variants.
- Shared categories, fabric, care, descriptions, materials, and stock availability.
- The **New arrival** checkbox saves `products.is_new` (`isNew` in code). It defaults to checked for new products. Unchecking it removes the product from new-arrival listings and its New badge; category assignments never mark a product as new.

Save operations validate all rows and update the product and variants in one transaction. Admin accounts are required for mutations. **Delete product** opens a confirmation dialog naming the product. Cancel sends no request; **Yes, delete product** permanently deletes the product and its variants in one transaction. The server requires `confirmed: true`. There is no archive/unarchive action.

Product deletion cascades through collection memberships, category ordering, wishlist entries and stock alerts. Existing orders and purchase snapshots remain; product and variant foreign keys on order items become null. Migration `0018_product_deletion` makes the order-item product reference nullable with `ON DELETE SET NULL`. The existing `is_archived` column remains for compatibility with historical records. Product deletion refreshes the admin list, product page, home page, new arrivals, categories, collections and search.

## Storefront and checkout

Catalog/category/search/landing lists have one card per variant. A product with two variants has two cards. Card links include `?variant=<variant-id>` and open that variant's gallery. Switching color navigates to its own variant URL. Price changes with the selected visible size. Lists display the lowest visible size price.

The home-page New Arrivals preview shows the first four variant cards with `is_new = true` and `is_archived = false`; `/new-arrivals` shows all of them. A checked product does not need a visible size price to appear here: unpriced pieces show “Coming soon” and their detail pages remain available for preview, with purchase unavailable until pricing is configured. Other catalog lists retain their visible-size pricing requirement. Archived products and products without variants are excluded. `/new-arivals` and old New Arrivals category URLs redirect to `/new-arrivals`, including the legacy `new-aravials` category spelling. The legacy category is excluded from product category choices; use the product checkbox instead. Saving a product refreshes the home page and New Arrivals listing.

New wishlist entries use variant IDs. Legacy product-level entries still resolve to the first variant and can be removed. Cart rows are distinguished by product ID, variant ID, size, color, and stitching choice. Old persisted carts without variant IDs are cleared on the version migration because they cannot identify the new variant records; shoppers must add those items again.

Checkout validates that the chosen variant belongs to the product and the size is visible. Prices and color come from the database, not submitted cart fields. Orders store `product_variant_id` plus immutable product/variant/size/color/price/image snapshots. Removing a variant clears its order-item foreign key, while new order snapshots retain the purchased details. Payment webhook and status-email flows continue to use the saved snapshot. Order confirmation email includes the selected color.

## Existing data and deployment

The user confirmed migrations through 0010 were applied and the earlier product data was removed. This code does not restore deleted rows or synthesize sample products. Create the new products and variants through admin. Keep the already-applied migration history unchanged. Other environments must have the matching schema before this code is deployed.

## Verification

`npx tsc --noEmit --incremental false`

The existing isolated PostgreSQL integration runner now covers variant CRUD, transaction rollback, variant ownership, two-card category results, search/pagination/wishlist identity, hidden sizes, global size validation, database-priced checkout, and existing payment/order flows. External payment and email providers are mocked.
