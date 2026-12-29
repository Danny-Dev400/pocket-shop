import { quoteCart } from "@pocket-shop/shared";
import { getProducts } from "../../api/client";
import { useRequest } from "../../api/useRequest";
import { acceptQuote, getCart, useCart } from "./cartStore";

async function load(signal: AbortSignal) {
  const products = await getProducts(signal);
  const quote = quoteCart(getCart(), products);
  acceptQuote(quote);
  return { products, changes: quote.changes };
}

/** The cart with current prices, plus what had to change since the shopper last saw it. */
export function useCartQuote() {
  // Not remembered, so an old list of changes never shows up again.
  const { state, retry } = useRequest("cart", load, { remember: false });
  const items = useCart();
  if (state.status !== "ready") return { state, retry, isEmpty: items.length === 0 };
  const { products, changes } = state.data;
  return { state, retry, isEmpty: items.length === 0, changes, quote: quoteCart(items, products) };
}
