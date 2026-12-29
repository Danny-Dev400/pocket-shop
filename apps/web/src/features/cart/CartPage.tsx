import type { ProductSummary } from "@pocket-shop/shared";
import { useRef } from "react";
import { Link } from "react-router";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { OrderPaid } from "../checkout/OrderPaid";
import { CartChanges } from "./CartChanges";
import { CartLine } from "./CartLine";
import { CartSummary } from "./CartSummary";
import { setQuantity } from "./cartStore";
import { EmptyCart } from "./EmptyCart";
import { useCartQuote } from "./useCartQuote";

export function CartPage() {
  usePageTitle("Cart");
  const { state, retry, isEmpty, changes, receipt, quote } = useCartQuote();
  const title = useRef<HTMLHeadingElement>(null);

  function remove(product: ProductSummary) {
    setQuantity(product, 0);
    // The button that was pressed is gone, so give the keyboard a place to continue from.
    title.current?.focus();
  }

  if (receipt) return <OrderPaid receipt={receipt} earlier />;
  return (
    <>
      <h1 ref={title} tabIndex={-1}>
        Cart
      </h1>
      <CartChanges changes={changes} />
      {isEmpty ? (
        <EmptyCart />
      ) : quote ? (
        <div className="cart">
          <ul className="cart-lines">
            {quote.lines.map(({ product, quantity }) => (
              <CartLine
                key={product.slug}
                product={product}
                quantity={quantity}
                onChange={(next) => setQuantity(product, next)}
                onRemove={() => remove(product)}
              />
            ))}
          </ul>
          <CartSummary quote={quote}>
            <Link to="/checkout" className="button">
              Checkout
            </Link>
          </CartSummary>
        </div>
      ) : state.status === "loading" ? (
        <p role="status">Loading your cart…</p>
      ) : (
        <LoadError what="your cart" onRetry={retry} />
      )}
    </>
  );
}
