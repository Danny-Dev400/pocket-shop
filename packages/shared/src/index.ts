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

export * from "./cart.js";
export * from "./customer.js";
export * from "./money.js";
export * from "./payment.js";
export * from "./admin.js";
