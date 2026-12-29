import type { Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { CartItem } from "./shared.js";

const MAX_PRODUCTS = 100;

export const limitBody = bodyLimit({
  maxSize: 32 * 1024,
  onError: (c) => c.json({ error: "Request too large" }, 413),
});

export async function readBody(c: Context): Promise<Record<string, unknown>> {
  const body: unknown = await c.req.json().catch(() => null);
  return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
}

/** Accepts only products and quantities. Any amount sent by the browser is ignored, except to explain a change. */
export function readItems(input: unknown): CartItem[] | null {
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

function isPositiveInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}
