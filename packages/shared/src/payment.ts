import type { Quote } from "./cart.js";

/** What the shopper can choose to simulate. No card details exist anywhere in this shop. */
export const paymentResults = ["approved", "declined", "no_response"] as const;

export type PaymentResult = (typeof paymentResults)[number];

/**
 * What a shopper can see about an order. It leaves out name, email and address on purpose:
 * finding an order must never reveal personal data.
 */
export type Receipt = {
  number: string;
  status: "pending" | "paid";
  /** ISO 8601 date and time. */
  createdAt: string;
  /** Names and prices as they were when the order was paid. */
  lines: { name: string; priceCents: number; quantity: number }[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
};

/** Why POST /api/orders did not end in a paid order. */
export type PaymentProblem =
  /** 402. Nothing was charged. */
  | { error: "declined" }
  /** 504. The shopper cannot know whether the payment went through, so they must be able to retry safely. */
  | { error: "no_response" }
  /** 409. Prices or stock changed. Nothing was charged and the shopper must accept the new amounts. */
  | { error: "changed"; quote: Quote };
