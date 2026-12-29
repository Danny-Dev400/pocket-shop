import { useEffect, useRef } from "react";
import { Link } from "react-router";
import type { CheckoutReview } from "../../api/client";
import { CartChanges } from "../cart/CartChanges";
import { CartSummary } from "../cart/CartSummary";
import { EmptyCart } from "../cart/EmptyCart";

export function Review({ review, onEdit }: { review: CheckoutReview; onEdit: () => void }) {
  const { customer, quote } = review;
  const title = useRef<HTMLHeadingElement>(null);

  // The form is gone, so take keyboard and screen reader users to the new content.
  useEffect(() => {
    title.current?.focus();
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <h1 ref={title} tabIndex={-1}>
        Review your order
      </h1>
      <CartChanges changes={quote.changes} />
      {quote.lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="cart">
          <section className="deliver-to" aria-labelledby="deliver-title">
            <h2 id="deliver-title">Deliver to</h2>
            <address>
              {customer.name}
              <br />
              {customer.address}
              <br />
              {customer.city}, {customer.postalCode}
              <br />
              {customer.email}
            </address>
            <button type="button" className="text-button" onClick={onEdit}>
              Edit details
            </button>
          </section>
          <CartSummary quote={quote} showProducts>
            <p>Payment is not available yet. Nothing has been ordered.</p>
            <Link to="/cart">Change cart</Link>
          </CartSummary>
        </div>
      )}
    </>
  );
}
