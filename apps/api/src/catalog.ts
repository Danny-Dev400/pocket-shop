import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "./db/client.js";
import { products } from "./db/schema.js";

/** Columns of a product that shoppers may see in a list. */
export const summary = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  priceCents: products.priceCents,
  stock: products.stock,
  image: products.image,
};

export const findActive = (slugs: string[]) =>
  getDb()
    .select(summary)
    .from(products)
    .where(and(eq(products.active, true), inArray(products.slug, slugs)));
