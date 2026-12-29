import type { Customer } from "./customer.js";
import type { ProductDetails } from "./index.js";
import type { Receipt } from "./payment.js";

/** Drawings that ship with the store. There are no uploads. */
export const productImages = [
  "desk-clock",
  "desk-lamp",
  "desk-plant",
  "dot-notebook",
  "enamel-mug",
  "mini-stapler",
  "paper-clips",
  "paper-scissors",
  "pencil-set",
  "steel-ruler",
  "sticky-notes",
  "tape-dispenser",
].map((name) => `/products/${name}.svg`);

export type AdminProduct = ProductDetails & { active: boolean };

export type AdminOrder = Receipt & Customer;

export type AdminOrdersPage = { orders: AdminOrder[]; hasMore: boolean };

export type ProductInput = Omit<AdminProduct, "id" | "slug">;

export type ProductErrors = Partial<Record<keyof ProductInput, string>>;

const MAX_PRICE_CENTS = 100_000;
const MAX_STOCK = 10_000;

/** Checks a product. The browser uses it for quick messages, the server decides. */
export function checkProduct(input: unknown): { product: ProductInput; errors: ProductErrors } {
  const values = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value.replace(/[\p{Cc}\s]+/gu, " ").trim() : "");
  const product: ProductInput = {
    name: text(values.name),
    description: text(values.description),
    priceCents: values.priceCents as number,
    stock: values.stock as number,
    image: text(values.image),
    active: values.active === true,
  };
  const errors: ProductErrors = {};
  if (!product.name) errors.name = "Enter a name.";
  else if (product.name.length > 80) errors.name = "Use 80 characters or fewer.";
  if (!product.description) errors.description = "Enter a description.";
  else if (product.description.length > 500) errors.description = "Use 500 characters or fewer.";
  if (!isWholeNumber(product.priceCents, 1, MAX_PRICE_CENTS)) {
    errors.priceCents = "Enter a price from 0.01 to 1000.00.";
  }
  if (!isWholeNumber(product.stock, 0, MAX_STOCK)) errors.stock = "Enter a whole number from 0 to 10000.";
  if (!productImages.includes(product.image)) errors.image = "Choose an image.";
  if (typeof values.active !== "boolean") errors.active = "Choose whether it is for sale.";
  return { product, errors };
}

function isWholeNumber(value: unknown, min: number, max: number) {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
}

/** "14.5" becomes 1450. Anything that is not a plain amount becomes NaN. */
export function parseDollars(text: string): number {
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(text.trim());
  // Whole numbers only: 19.99 * 100 is not exactly 1999.
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : NaN;
}
