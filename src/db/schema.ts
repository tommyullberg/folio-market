import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const products = pgTable(
  "products",
  {
    id: integer("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    brand: text("brand").notNull(),
    brandSlug: text("brand_slug").notNull(),
    gender: text("gender").notNull(),
    genderSlug: text("gender_slug").notNull(),
    masterCategory: text("master_category").notNull(),
    masterCategorySlug: text("master_category_slug").notNull(),
    subCategory: text("sub_category").notNull(),
    subCategorySlug: text("sub_category_slug").notNull(),
    articleType: text("article_type").notNull(),
    articleTypeSlug: text("article_type_slug").notNull(),
    baseColour: text("base_colour").notNull(),
    baseColourSlug: text("base_colour_slug").notNull(),
    season: text("season").notNull(),
    seasonSlug: text("season_slug").notNull(),
    year: integer("year").notNull(),
    usage: text("usage").notNull(),
    usageSlug: text("usage_slug").notNull(),
    priceCents: integer("price_cents").notNull(),
    originalPriceCents: integer("original_price_cents"),
    discountPercent: integer("discount_percent").notNull().default(0),
    rating: real("rating").notNull().default(4.5),
    reviewCount: integer("review_count").notNull().default(0),
    stockCount: integer("stock_count").notNull().default(0),
    sizes: text("sizes").array().notNull(),
    imageUrl: text("image_url").notNull(),
    description: text("description").notNull(),
    materials: text("materials").notNull(),
    isFeatured: boolean("is_featured").notNull().default(false),
    isNewArrival: boolean("is_new_arrival").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_products_taxonomy").on(
      table.genderSlug,
      table.masterCategorySlug,
      table.articleTypeSlug,
    ),
    index("idx_products_brand_slug").on(table.brandSlug),
    index("idx_products_colour_slug").on(table.baseColourSlug),
    index("idx_products_season_usage").on(table.seasonSlug, table.usageSlug),
    index("idx_products_price_cents").on(table.priceCents),
    index("idx_products_rating").on(table.rating),
    index("idx_products_discount_stock").on(table.discountPercent, table.stockCount),
    index("idx_products_featured_new").on(table.isFeatured, table.isNewArrival),
    index("idx_products_search").using(
      "gin",
      sql`to_tsvector('english', ${table.title} || ' ' || ${table.brand} || ' ' || ${table.articleType} || ' ' || ${table.baseColour})`,
    ),
  ],
);

export const productReviews = pgTable(
  "product_reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    authorName: text("author_name").notNull(),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    comment: text("comment").notNull(),
    verifiedPurchase: boolean("verified_purchase").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_product_reviews_product_created").on(table.productId, table.createdAt),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    status: text("status").notNull().default("confirmed"),
    customerEmail: text("customer_email").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    addressLine1: text("address_line_1").notNull(),
    addressLine2: text("address_line_2"),
    city: text("city").notNull(),
    postalCode: text("postal_code").notNull(),
    country: text("country").notNull(),
    deliveryMethod: text("delivery_method").notNull(),
    paymentMethod: text("payment_method").notNull(),
    promoCode: text("promo_code"),
    subtotalCents: integer("subtotal_cents").notNull(),
    discountCents: integer("discount_cents").notNull().default(0),
    shippingCents: integer("shipping_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("idx_orders_email_created").on(table.customerEmail, table.createdAt),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    productTitle: text("product_title").notNull(),
    productBrand: text("product_brand").notNull(),
    productImageUrl: text("product_image_url").notNull(),
    size: text("size").notNull(),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
    lineTotalCents: integer("line_total_cents").notNull(),
  },
  (table) => [
    index("idx_order_items_order_id").on(table.orderId),
    index("idx_order_items_product_id").on(table.productId),
  ],
);

export const productsRelations = relations(products, ({ many }) => ({
  reviews: many(productReviews),
  orderItems: many(orderItems),
}));

export const productReviewsRelations = relations(productReviews, ({ one }) => ({
  product: one(products, {
    fields: [productReviews.productId],
    references: [products.id],
  }),
}));

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export type ProductRow = typeof products.$inferSelect;
export type NewProductRow = typeof products.$inferInsert;
export type ProductReviewRow = typeof productReviews.$inferSelect;
export type NewProductReviewRow = typeof productReviews.$inferInsert;
export type OrderRow = typeof orders.$inferSelect;
export type NewOrderRow = typeof orders.$inferInsert;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type NewOrderItemRow = typeof orderItems.$inferInsert;
