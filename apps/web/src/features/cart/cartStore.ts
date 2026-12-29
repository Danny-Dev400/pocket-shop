import type { ProductSummary } from "@pocket-shop/shared";
import { useSyncExternalStore } from "react";

/** Only what the shopper chose. Names, prices and stock always come from the API. */
export type CartItem = { slug: string; quantity: number };

const KEY = "pocket-shop-cart";
const listeners = new Set<() => void>();
let items = read();

function read(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    const quantities = new Map<string, number>();
    for (const item of saved as (Partial<CartItem> | null)[]) {
      const quantity = item?.quantity;
      if (typeof item?.slug === "string" && Number.isSafeInteger(quantity) && quantity! > 0) {
        quantities.set(item.slug, quantity!);
      }
    }
    return Array.from(quantities, ([slug, quantity]) => ({ slug, quantity }));
  } catch {
    // Storage is blocked or its content is damaged: start with an empty cart.
    return [];
  }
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

export const useCart = () => useSyncExternalStore(subscribe, () => items);

export const countItems = (cart: CartItem[]) => cart.reduce((sum, item) => sum + item.quantity, 0);

/** Sets how many units the cart holds. Zero removes the product. */
export function setQuantity(slug: string, quantity: number) {
  if (quantity <= 0) save(items.filter((item) => item.slug !== slug));
  else if (items.some((item) => item.slug === slug)) {
    save(items.map((item) => (item.slug === slug ? { slug, quantity } : item)));
  } else save([...items, { slug, quantity }]);
}

/** Adds units to the ones already in the cart, never past the stock. */
export function addToCart(product: ProductSummary, quantity: number) {
  const current = items.find((item) => item.slug === product.slug)?.quantity ?? 0;
  setQuantity(product.slug, Math.min(product.stock, current + quantity));
}

/** Fits the cart to what the shop can sell now. Returns a message for each change. */
export function fitToStock(products: ProductSummary[]): string[] {
  const changes: string[] = [];
  const next = items.flatMap((item) => {
    const product = products.find(({ slug }) => slug === item.slug);
    if (!product) {
      changes.push("One product is no longer for sale, so we removed it.");
      return [];
    }
    if (product.stock === 0) {
      changes.push(`${product.name} sold out, so we removed it.`);
      return [];
    }
    if (item.quantity > product.stock) {
      changes.push(`${product.name}: only ${product.stock} left, so we changed your quantity.`);
      return [{ ...item, quantity: product.stock }];
    }
    return [item];
  });
  if (changes.length > 0) save(next);
  return changes;
}
