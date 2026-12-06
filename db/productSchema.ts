import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
  boolean,
  index,
  jsonb,
  primaryKey,
} from "drizzle-orm/pg-core";
import type { SizePrice } from "../lib/productPricing";

export const category = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 140 }).unique().notNull(),
    image: varchar("image"),
    tagline: varchar("tagline"),
    level: integer("level").notNull().default(1),
    parentId: varchar("parent_id"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("category_slug_idx").on(table.slug),
    index("category_level_idx").on(table.level),
  ],
);

export const categoryPriority = pgTable("category_priorities", {
  categoryId: uuid("category_id").primaryKey().references(() => category.id, { onDelete: "cascade" }),
  priority: integer("priority").notNull().default(1),
});

export const product = pgTable(
  "products",
  {
    // about product
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name"),
    sku: varchar("sku"),
    fabric: varchar("fabric"),

    care: varchar("care"),
    style_note: varchar("style_note"),
    customization: varchar("customization"),
    isInStoke: boolean("in_stock").default(true),
    isNew: boolean("is_new").notNull().default(true),
    isArchived: boolean("is_archived").notNull().default(false),
    model_height: varchar("model_height"),
    description: varchar("description"),
    basePrice: integer("base_price"),
    pricingConfig: jsonb("pricing_config").$type<SizePrice[]>().notNull().default([]),
    categoryId1: varchar("category_id_1"),
    categoryId2: varchar("category2_id_2"),
    slug: varchar("slug").unique().notNull(),

    //   all the filters
    sizes: varchar("sizes").array(),
    colors: varchar("colors").array(),
    materials: varchar("materials").array(),

    // timestamp
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("name_idx").on(table.name),
    index("slug_idx").on(table.slug),
  ],
);

export const categoryProductPriority = pgTable("category_product_priorities", {
  categoryId: uuid("category_id").notNull().references(() => category.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => product.id, { onDelete: "cascade" }),
  priority: integer("priority").notNull().default(1),
}, (table) => [
  primaryKey({ columns: [table.categoryId, table.productId] }),
  index("category_product_priorities_product_idx").on(table.productId),
]);

export const productVarient = pgTable("product_varient", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id")
    .notNull()
    .references(() => product.id),
  color: varchar("color").notNull(),
  images: varchar("images").array(),
  bannerImage: varchar("banner_image").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
