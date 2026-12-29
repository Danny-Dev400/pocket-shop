import { sql } from "drizzle-orm";
import { getDb } from "./client.js";
import { sampleProducts } from "./sample-products.js";
import { orderItems, orders, products } from "./schema.js";

/** Removes every order and product, then adds the sample products. Only the QA environment may call it. */
export function resetQaData() {
  return getDb().transaction(async (tx) => {
    await tx.execute(sql`truncate ${orderItems}, ${orders}, ${products} restart identity`);
    const added = await tx.insert(products).values(sampleProducts).returning({ id: products.id });
    return added.length;
  });
}
