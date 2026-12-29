import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Money is always a whole number of US cents.

export const products = pgTable(
  "products",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    description: text().notNull(),
    priceCents: integer("price_cents").notNull(),
    stock: integer().notNull(),
    image: text().notNull(),
    active: boolean().notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("products_price_positive", sql`${t.priceCents} > 0`), check("products_stock_not_negative", sql`${t.stock} >= 0`)],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Chosen by the browser for each purchase. Being unique is what makes retries safe. */
    checkoutId: uuid("checkout_id").notNull().unique(),
    number: text().notNull().unique(),
    status: text({ enum: ["pending", "paid"] }).notNull().default("pending"),
    name: text().notNull(),
    email: text().notNull(),
    address: text().notNull(),
    city: text().notNull(),
    postalCode: text("postal_code").notNull(),
    subtotalCents: integer("subtotal_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull(),
    totalCents: integer("total_cents").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("orders_status_known", sql`${t.status} in ('pending', 'paid')`),
    check("orders_amounts_not_negative", sql`${t.subtotalCents} >= 0 and ${t.shippingCents} >= 0`),
    check("orders_total_adds_up", sql`${t.totalCents} = ${t.subtotalCents} + ${t.shippingCents}`),
  ],
);

/** Keeps the name and price at purchase time, so later product edits never rewrite an order. */
export const orderItems = pgTable(
  "order_items",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id),
    productName: text("product_name").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
    quantity: integer().notNull(),
  },
  (t) => [
    index("order_items_order_id").on(t.orderId),
    check("order_items_price_positive", sql`${t.unitPriceCents} > 0`),
    check("order_items_quantity_positive", sql`${t.quantity} > 0`),
  ],
);

export const adminSessions = pgTable("admin_sessions", {
  /** Never the token itself, so reading this table does not let anyone sign in. */
  tokenHash: text("token_hash").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const signInAttempts = pgTable("sign_in_attempts", {
  /** A keyed hash of the network address, never the address. */
  client: text().primaryKey(),
  failures: integer().notNull(),
  lastFailureAt: timestamp("last_failure_at", { withTimezone: true }).notNull(),
});
