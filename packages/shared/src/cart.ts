import type { ProductSummary } from "./index.js";
import { formatCents } from "./money.js";

const SHIPPING_CENTS = 500;
const FREE_SHIPPING_FROM_CENTS = 5000;

export type CartItem = {
  slug: string;
  quantity: number;
  /** The price the shopper last saw. It only serves to say what changed, never to charge. */
  seenPriceCents?: number;
};

export type QuoteLine = { product: ProductSummary; quantity: number };

export type Quote = {
  lines: QuoteLine[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  /** What is still missing for free shipping, or zero. */
  toFreeShippingCents: number;
  /** One message for each difference between what the shopper chose and what the shop can sell. */
  changes: string[];
};

/** The only place that prices a cart. The browser uses it to show amounts, the server to decide them. */
export function quoteCart(items: CartItem[], products: ProductSummary[]): Quote {
  const changes: string[] = [];
  const lines: QuoteLine[] = [];

  for (const item of items) {
    const product = products.find(({ slug }) => slug === item.slug);
    if (!product) {
      changes.push("One product is no longer for sale, so we removed it.");
      continue;
    }
    if (product.stock === 0) {
      changes.push(`Sold out: ${product.name}. We removed it from your cart.`);
      continue;
    }
    if (item.quantity > product.stock) {
      changes.push(`${product.name}: only ${product.stock} left, so we changed your quantity.`);
    }
    if (item.seenPriceCents !== undefined && item.seenPriceCents !== product.priceCents) {
      const [now, before] = [formatCents(product.priceCents), formatCents(item.seenPriceCents)];
      changes.push(`${product.name} now costs ${now}. It was ${before}.`);
    }
    lines.push({ product, quantity: Math.min(item.quantity, product.stock) });
  }

  const subtotalCents = lines.reduce((sum, { product, quantity }) => sum + product.priceCents * quantity, 0);
  const toFreeShippingCents = Math.max(0, FREE_SHIPPING_FROM_CENTS - subtotalCents);
  const shippingCents = lines.length > 0 && toFreeShippingCents > 0 ? SHIPPING_CENTS : 0;
  return {
    lines,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    toFreeShippingCents,
    changes,
  };
}
