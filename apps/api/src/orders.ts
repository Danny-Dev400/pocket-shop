import { randomInt } from "node:crypto";
import { and, asc, eq, inArray, type SQL, sql } from "drizzle-orm";
import { summary } from "./catalog.js";
import { type Db, getDb } from "./db/client.js";
import { orderItems, orders, products } from "./db/schema.js";
import { type CartItem, type Customer, type Quote, quoteCart, type Receipt } from "./shared.js";

type Purchase = { checkoutId: string; customer: Customer; items: CartItem[]; totalCents: number };

type Outcome = { receipt: Receipt; quote?: undefined } | { quote: Quote; receipt?: undefined };

type Transaction = Parameters<Parameters<Db["transaction"]>[0]>[0];

async function readReceipt(db: Db | Transaction, condition: SQL | undefined): Promise<Receipt | undefined> {
  const [order] = await db.select().from(orders).where(condition);
  if (!order) return undefined;
  const lines = await db
    .select({ name: orderItems.productName, priceCents: orderItems.unitPriceCents, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .orderBy(asc(orderItems.id));
  const { number, status, createdAt, subtotalCents, shippingCents, totalCents } = order;
  return { number, status, createdAt: createdAt.toISOString(), lines, subtotalCents, shippingCents, totalCents };
}

/** The paid order of a checkout, if there is one. */
export const findReceipt = (checkoutId: string, db: Db | Transaction = getDb()) =>
  readReceipt(db, eq(orders.checkoutId, checkoutId));

/** Both must match. The caller cannot tell which one failed, so nobody can learn who has bought here. */
export const findOrder = (number: string, email: string) =>
  readReceipt(
    getDb(),
    and(eq(orders.number, number.trim().toUpperCase()), eq(sql`lower(${orders.email})`, email.trim().toLowerCase())),
  );

/**
 * Creates a paid order and takes its units from the stock, all or nothing.
 * A checkout ends in one order at most, however many times this runs.
 */
export function placePaidOrder({ checkoutId, customer, items, totalCents }: Purchase): Promise<Outcome> {
  return getDb().transaction(async (tx) => {
    // Locks the products until the end, always in the same order so two purchases cannot block each other.
    const slugs = items.map(({ slug }) => slug);
    const current = await tx
      .select(summary)
      .from(products)
      .where(and(eq(products.active, true), inArray(products.slug, slugs)))
      .orderBy(asc(products.id))
      .for("update");

    // After the lock: a double click waits above and finds here the order made by the first click.
    const paid = await findReceipt(checkoutId, tx);
    if (paid) return { receipt: paid };

    const quote = quoteCart(items, current);
    if (quote.changes.length > 0 || quote.totalCents !== totalCents) return { quote };

    const { subtotalCents, shippingCents } = quote;
    const [order] = await tx
      .insert(orders)
      .values({ ...customer, checkoutId, number: newNumber(), status: "paid", subtotalCents, shippingCents, totalCents })
      .onConflictDoNothing({ target: orders.checkoutId })
      .returning({ id: orders.id });
    // Without a new order, the same checkout was paid at this very moment with different products.
    if (order) {
      await tx.insert(orderItems).values(
        quote.lines.map(({ product, quantity }) => ({
          orderId: order.id,
          productId: product.id,
          productName: product.name,
          unitPriceCents: product.priceCents,
          quantity,
        })),
      );
      for (const { product, quantity } of quote.lines) {
        await tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${quantity}` })
          .where(eq(products.id, product.id));
      }
    }
    const receipt = await findReceipt(checkoutId, tx);
    if (!receipt) throw new Error("The order was neither created nor found");
    return { receipt };
  });
}

// Without 0, O, 1, I or L, which are easy to confuse when reading a number aloud.
const LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

const newNumber = () => `PS-${Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;
