import { Hono } from "hono";
import { findActive } from "../catalog.js";
import { limitBody, readBody, readItems } from "../requests.js";
import { checkCustomer, type CheckoutRejection, quoteCart } from "../shared.js";

/** Checks the details and prices the cart. It saves nothing: the order is created when the shopper pays. */
export const checkout = new Hono().post("/", limitBody, async (c) => {
  c.header("Cache-Control", "no-store");
  const body = await readBody(c);
  const items = readItems(body.items);
  if (!items) return c.json({ error: "Invalid cart" }, 400);

  const { customer, errors } = checkCustomer(body.customer);
  if (Object.keys(errors).length > 0) {
    return c.json<CheckoutRejection>({ error: "Check your details", fields: errors }, 422);
  }
  const products = await findActive(items.map(({ slug }) => slug));
  return c.json({ customer, quote: quoteCart(items, products) });
});
