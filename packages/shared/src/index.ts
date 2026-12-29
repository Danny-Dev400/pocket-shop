/** Contract between the web app and the API. Change it here and both sides must agree. */
export type Health = {
  status: "ok" | "degraded";
  database: "online" | "offline";
  version: string;
  /** Short commit of the running build, or null outside Vercel. */
  commit: string | null;
};

/** What the catalog needs to show one product. */
export type ProductSummary = {
  id: number;
  slug: string;
  name: string;
  /** Whole number of US cents. */
  priceCents: number;
  /** Units left. Zero means sold out. */
  stock: number;
  image: string;
};

/** Everything the product page shows. */
export type ProductDetails = ProductSummary & { description: string };

const SHIPPING_CENTS = 500;
const FREE_SHIPPING_FROM_CENTS = 5000;

/** The only place that knows the shipping rules. Both sides must use it. */
export function orderTotals(lines: { priceCents: number; quantity: number }[]) {
  const subtotalCents = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
  const missing = FREE_SHIPPING_FROM_CENTS - subtotalCents;
  const shippingCents = lines.length > 0 && missing > 0 ? SHIPPING_CENTS : 0;
  return {
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    /** What is still missing for free shipping, or zero. */
    toFreeShippingCents: Math.max(0, missing),
  };
}
