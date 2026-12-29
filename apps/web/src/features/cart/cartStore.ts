import type { CartItem, ProductSummary, Quote } from "@pocket-shop/shared";
import { useSyncExternalStore } from "react";

const KEY = "pocket-shop-cart";
const listeners = new Set<() => void>();
let items = read();

function read(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    const valid = new Map<string, CartItem>();
    for (const item of saved as (Partial<CartItem> | null)[]) {
      if (typeof item?.slug !== "string" || !isPositiveInteger(item.quantity)) continue;
      const seenPriceCents = isPositiveInteger(item.seenPriceCents) ? item.seenPriceCents : undefined;
      valid.set(item.slug, { slug: item.slug, quantity: item.quantity, seenPriceCents });
    }
    return [...valid.values()];
  } catch {
    // Storage is blocked or its content is damaged: start with an empty cart.
    return [];
  }
}

// A hoisted function on purpose: read() already runs while this file loads.
function isPositiveInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

function save(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: the cart still works until the page closes.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

// Another tab changed the cart.
window.addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return;
  items = read();
  listeners.forEach((notify) => notify());
});

export const getCart = () => items;

export const useCart = () => useSyncExternalStore(subscribe, getCart);

export const countItems = (cart: CartItem[]) => cart.reduce((sum, item) => sum + item.quantity, 0);

/** Sets how many units the cart holds. Zero removes the product. */
export function setQuantity(product: ProductSummary, quantity: number) {
  const { slug, priceCents } = product;
  const line = { slug, quantity, seenPriceCents: priceCents };
  if (quantity <= 0) save(items.filter((item) => item.slug !== slug));
  else if (items.some((item) => item.slug === slug)) save(items.map((item) => (item.slug === slug ? line : item)));
  else save([...items, line]);
}

/** Adds units to the ones already in the cart, never past the stock. */
export function addToCart(product: ProductSummary, quantity: number) {
  const current = items.find((item) => item.slug === product.slug)?.quantity ?? 0;
  setQuantity(product, Math.min(product.stock, current + quantity));
}

/** Takes out units that were paid for. Anything added meanwhile, such as in another tab, stays. */
export function takeFromCart(paid: CartItem[]) {
  save(
    items.flatMap((item) => {
      const quantity = item.quantity - (paid.find(({ slug }) => slug === item.slug)?.quantity ?? 0);
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }),
  );
}

/** Makes the cart match what the shopper has just been shown. */
export function acceptQuote({ lines }: Quote) {
  save(toItems(lines));
}

/** Quoted lines as cart items, with the prices the shopper has been shown. */
export function toItems(lines: Quote["lines"]): CartItem[] {
  return lines.map(({ product, quantity }) => ({ slug: product.slug, quantity, seenPriceCents: product.priceCents }));
}
