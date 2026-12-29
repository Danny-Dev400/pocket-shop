import { asc, eq } from "drizzle-orm";
import { summary } from "../catalog.js";
import { getDb } from "../db/client.js";
import { products } from "../db/schema.js";
import type { AdminProduct, ProductInput } from "../shared.js";

const columns = { ...summary, description: products.description, active: products.active };

export const listProducts = (): Promise<AdminProduct[]> =>
  getDb().select(columns).from(products).orderBy(asc(products.id));

export async function createProduct(input: ProductInput): Promise<AdminProduct> {
  const base = toSlug(input.name);
  for (let n = 1; n <= 100; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const [created] = await getDb()
      .insert(products)
      .values({ ...input, slug })
      .onConflictDoNothing({ target: products.slug })
      .returning(columns);
    if (created) return created;
  }
  throw new Error(`No free address for "${base}"`);
}

/**
 * Saves the changes. The address (slug) never changes, so shared links keep working.
 * `seenStock` is the stock the admin was looking at: a sale made meanwhile must not be undone.
 */
export function updateProduct(id: number, input: ProductInput, seenStock: number) {
  return getDb().transaction(async (tx) => {
    const [current] = await tx
      .select({ stock: products.stock })
      .from(products)
      .where(eq(products.id, id))
      .for("update");
    if (!current) return { result: "missing" as const };
    const stockEdited = input.stock !== seenStock;
    if (stockEdited && current.stock !== seenStock) return { result: "stock_changed" as const, stock: current.stock };
    const [product] = await tx
      .update(products)
      .set({ ...input, stock: stockEdited ? input.stock : current.stock })
      .where(eq(products.id, id))
      .returning(columns);
    return { result: "saved" as const, product: product! };
  });
}

/** "Café Mug" becomes "cafe-mug". */
function toSlug(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "product";
}
