import type { Db } from "./client.js";
import { sampleProducts } from "./sample-products.js";
import { products } from "./schema.js";

/** Adds the sample products only to an empty catalog. Returns how many were added. */
export async function seedIfEmpty(db: Db): Promise<number> {
  const existing = await db.select({ id: products.id }).from(products).limit(1);
  if (existing.length > 0) return 0;
  const added = await db.insert(products).values(sampleProducts).onConflictDoNothing().returning({ id: products.id });
  return added.length;
}
