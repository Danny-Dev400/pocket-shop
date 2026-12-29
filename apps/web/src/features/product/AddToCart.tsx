import type { ProductSummary } from "@pocket-shop/shared";
import { useState } from "react";
import { Link } from "react-router";
import { QuantityPicker } from "../../components/QuantityPicker";
import { addToCart, useCart } from "../cart/cartStore";

export function AddToCart({ product }: { product: ProductSummary }) {
  const [wanted, setWanted] = useState(1);
  const inCart = useCart().find(({ slug }) => slug === product.slug)?.quantity ?? 0;
  // Units already in the cart count, so the shopper can never collect more than the stock.
  const available = Math.max(0, product.stock - inCart);
  const quantity = Math.min(wanted, available);

  function add() {
    addToCart(product, quantity);
    setWanted(1);
  }

  return (
    <div className="add-to-cart">
      {available > 0 && (
        <>
          <QuantityPicker value={quantity} max={available} onChange={setWanted} />
          <button type="button" onClick={add}>
            Add to cart
          </button>
        </>
      )}
      <p role="status">
        {inCart > 0 && (
          <>
            {available > 0 ? `${inCart} in your cart.` : "You have all we have left in your cart."}{" "}
            <Link to="/cart">View cart</Link>
          </>
        )}
      </p>
    </div>
  );
}
