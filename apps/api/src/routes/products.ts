import type { ProductDetails, ProductSummary } from "@pocket-shop/shared";
import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getDb } from "../db/client.js";
import { products as table } from "../db/schema.js";

const summary = {
  id: table.id,
  slug: table.slug,
  name: table.name,
  priceCents: table.priceCents,
  stock: table.stock,
  image: table.image,
};

export const products = new Hono();

products.get("/", async (c) => {
  // Stock changes with every purchase, so browsers must always ask again.
  c.header("Cache-Control", "no-store");
  const active = await getDb()
    .select(summary)
    .from(table)
    .where(eq(table.active, true))
    .orderBy(asc(table.id));
  return c.json<ProductSummary[]>(active);
});

products.get("/:slug", async (c) => {
  c.header("Cache-Control", "no-store");
  const [product] = await getDb()
    .select({ ...summary, description: table.description })
    .from(table)
    .where(and(eq(table.slug, c.req.param("slug")), eq(table.active, true)));
  // Inactive products answer like unknown ones, so nobody can tell they exist.
  if (!product) return c.json({ error: "Product not found" }, 404);
  return c.json<ProductDetails>(product);
});
