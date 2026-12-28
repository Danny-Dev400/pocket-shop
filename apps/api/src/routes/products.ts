import type { ProductSummary } from "@pocket-shop/shared";
import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getDb } from "../db/client.js";
import { products as table } from "../db/schema.js";

export const products = new Hono().get("/", async (c) => {
  // Stock changes with every purchase, so browsers must always ask again.
  c.header("Cache-Control", "no-store");
  const active = await getDb()
    .select({
      id: table.id,
      slug: table.slug,
      name: table.name,
      priceCents: table.priceCents,
      stock: table.stock,
      image: table.image,
    })
    .from(table)
    .where(eq(table.active, true))
    .orderBy(asc(table.id));
  return c.json<ProductSummary[]>(active);
});
