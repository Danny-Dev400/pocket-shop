import type { CartItem, Receipt } from "@pocket-shop/shared";
import { getReceipt } from "../../api/client";
import { takeFromCart } from "../cart/cartStore";

/** A purchase sent to the API whose result the browser does not know yet. */
type OpenPurchase = { checkoutId: string; items: CartItem[] };

const KEY = "pocket-shop-checkout";
// Used alone when storage is blocked: retries stay safe until the page closes.
let current: OpenPurchase | null = null;

function read(): OpenPurchase | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<OpenPurchase> | null;
    if (typeof saved?.checkoutId === "string" && Array.isArray(saved.items)) return saved as OpenPurchase;
  } catch {
    // Storage is blocked or its content is damaged.
  }
  return current;
}

/** Repeating an unanswered purchase keeps its id, which is what stops a second charge. */
export function openPurchase(items: CartItem[]): string {
  current = { checkoutId: read()?.checkoutId ?? crypto.randomUUID(), items };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage is blocked.
  }
  return current.checkoutId;
}

/** The API gave a clear answer. The next purchase is a new one. */
export function closePurchase({ paid }: { paid: boolean }) {
  const purchase = read();
  current = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked.
  }
  if (paid && purchase) takeFromCart(purchase.items);
}

/**
 * Finds out whether an unanswered purchase was paid after all. It must run before the cart is compared
 * with the stock, or the shopper's own purchase could look like someone else took the last unit.
 */
export async function settleOpenPurchase(signal: AbortSignal): Promise<Receipt | null> {
  const purchase = read();
  if (!purchase) return null;
  const { receipt } = await getReceipt(purchase.checkoutId, signal);
  if (receipt) closePurchase({ paid: true });
  return receipt;
}
