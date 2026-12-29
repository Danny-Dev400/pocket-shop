import { orderTotals, type ProductSummary } from "@pocket-shop/shared";
import { useRef } from "react";
import { Link } from "react-router";
import { getProducts } from "../../api/client";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { CartLine } from "./CartLine";
import { CartSummary } from "./CartSummary";
import { fitToStock, setQuantity, useCart } from "./cartStore";

async function loadCart(signal: AbortSignal) {
  const products = await getProducts(signal);
  return { products, changes: fitToStock(products) };
}

export function CartPage() {
  usePageTitle("Cart");
  const { state, retry } = useRequest("cart", loadCart);
  const items = useCart();
  const title = useRef<HTMLHeadingElement>(null);

  function remove(slug: string) {
    setQuantity(slug, 0);
    // The button that was pressed is gone, so give the keyboard a place to continue from.
    title.current?.focus();
  }

  return (
    <>
      <h1 ref={title} tabIndex={-1}>
        Cart
      </h1>
      {state.status === "ready" && state.data.changes.length > 0 && (
        <ul className="cart-changes" role="status">
          {state.data.changes.map((change, i) => (
            <li key={i}>{change}</li>
          ))}
        </ul>
      )}
      {items.length === 0 ? (
        <>
          <p>Your cart is empty.</p>
          <Link to="/">See all products</Link>
        </>
      ) : state.status === "ready" ? (
        <CartContents products={state.data.products} onRemove={remove} />
      ) : state.status === "loading" ? (
        <p role="status">Loading your cart…</p>
      ) : (
        <LoadError what="your cart" onRetry={retry} />
      )}
    </>
  );
}

function CartContents({ products, onRemove }: { products: ProductSummary[]; onRemove: (slug: string) => void }) {
  const lines = useCart().flatMap((item) => {
    const product = products.find(({ slug }) => slug === item.slug);
    return product ? [{ product, quantity: Math.min(item.quantity, product.stock) }] : [];
  });
  const totals = orderTotals(lines.map(({ product, quantity }) => ({ priceCents: product.priceCents, quantity })));

  return (
    <div className="cart">
      <ul className="cart-lines">
        {lines.map(({ product, quantity }) => (
          <CartLine
            key={product.slug}
            product={product}
            quantity={quantity}
            onChange={(next) => setQuantity(product.slug, next)}
            onRemove={() => onRemove(product.slug)}
          />
        ))}
      </ul>
      <CartSummary totals={totals} />
    </div>
  );
}
