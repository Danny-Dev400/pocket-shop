import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { findActive } from "../catalog.js";
import { type CartItem, checkCustomer, type CheckoutRejection, quoteCart } from "../shared.js";

const MAX_PRODUCTS = 100;

/** Checks the details and prices the cart. It saves nothing: the order is created when the shopper pays. */
export const checkout = new Hono().post(
  "/",
  bodyLimit({ maxSize: 32 * 1024, onError: (c) => c.json({ error: "Request too large" }, 413) }),
  async (c) => {
    c.header("Cache-Control", "no-store");
    const body = (await c.req.json().catch(() => null)) as { customer?: unknown; items?: unknown } | null;
    const items = readItems(body?.items);
    if (!items) return c.json({ error: "Invalid cart" }, 400);

    const { customer, errors } = checkCustomer(body?.customer);
    if (Object.keys(errors).length > 0) {
      return c.json<CheckoutRejection>({ error: "Check your details", fields: errors }, 422);
    }
    const products = await findActive(items.map(({ slug }) => slug));
    return c.json({ customer, quote: quoteCart(items, products) });
  },
);

/** Accepts only products and quantities. Any amount sent by the browser is ignored, except to explain a change. */
function readItems(input: unknown): CartItem[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_PRODUCTS) return null;
  const items = new Map<string, CartItem>();
  for (const entry of input as (Partial<CartItem> | null)[]) {
    if (typeof entry?.slug !== "string" || !isPositiveInteger(entry.quantity)) return null;
    items.set(entry.slug, {
      slug: entry.slug,
      quantity: entry.quantity + (items.get(entry.slug)?.quantity ?? 0),
      seenPriceCents: isPositiveInteger(entry.seenPriceCents) ? entry.seenPriceCents : undefined,
    });
  }
  return [...items.values()];
}

const isPositiveInteger = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;
