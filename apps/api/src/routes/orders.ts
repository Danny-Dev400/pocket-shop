import { type Context, Hono } from "hono";
import { findOrder, findReceipt, placePaidOrder } from "../orders.js";
import { limitBody, readBody, readItems } from "../requests.js";
import {
  checkCustomer,
  type CheckoutRejection,
  type PaymentProblem,
  type PaymentResult,
  paymentResults,
  type Receipt,
} from "../shared.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const orders = new Hono();

/** Pays for a cart. `checkoutId` identifies the purchase, so repeating a request never charges twice. */
orders.post("/", limitBody, async (c) => {
  c.header("Cache-Control", "no-store");
  const body = await readBody(c);
  const { checkoutId, totalCents } = body;
  if (typeof checkoutId !== "string" || !UUID.test(checkoutId)) return c.json({ error: "Invalid checkout" }, 400);
  if (!Number.isSafeInteger(totalCents)) return c.json({ error: "Invalid total" }, 400);
  const payment = paymentResults.find((result) => result === body.payment);
  if (!payment) return c.json({ error: "Invalid payment" }, 400);
  const items = readItems(body.items);
  if (!items) return c.json({ error: "Invalid cart" }, 400);
  const { customer, errors } = checkCustomer(body.customer);
  if (Object.keys(errors).length > 0) {
    return c.json<CheckoutRejection>({ error: "Check your details", fields: errors }, 422);
  }

  // A retry of something already paid gets its order back, whatever result it asks to simulate.
  const paid = await findReceipt(checkoutId);
  if (paid) return c.json<Receipt>(paid);
  if (payment === "declined") return problem(c, 402, { error: "declined" });

  const { quote, receipt } = await placePaidOrder({ checkoutId, customer, items, totalCents: totalCents as number });
  if (quote) return problem(c, 409, { error: "changed", quote });
  return answer(c, payment, receipt);
});

/** Lets a shopper who got no answer find out whether they paid. */
orders.get("/receipt/:checkoutId", async (c) => {
  c.header("Cache-Control", "no-store");
  const checkoutId = c.req.param("checkoutId");
  const receipt = UUID.test(checkoutId) ? await findReceipt(checkoutId) : undefined;
  return c.json<{ receipt: Receipt | null }>({ receipt: receipt ?? null });
});

/** A POST, so the email never ends up in an address, a history or a log. */
orders.post("/lookup", limitBody, async (c) => {
  c.header("Cache-Control", "no-store");
  const { number, email } = await readBody(c);
  const order =
    typeof number === "string" && typeof email === "string" && !/\0/.test(number + email)
      ? await findOrder(number, email)
      : undefined;
  return order ? c.json<Receipt>(order) : c.json({ error: "Order not found" }, 404);
});

/** "No response" is the worst case on purpose: the payment went through, but the answer got lost. */
function answer(c: Context, payment: PaymentResult, receipt: Receipt) {
  if (payment === "no_response") return problem(c, 504, { error: "no_response" });
  return c.json<Receipt>(receipt, 201);
}

const problem = (c: Context, status: 402 | 409 | 504, body: PaymentProblem) => c.json(body, status);
