import type { PaymentResult } from "@pocket-shop/shared";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import type { CheckoutReview } from "../../api/client";
import { CartChanges } from "../cart/CartChanges";
import { CartSummary } from "../cart/CartSummary";
import { EmptyCart } from "../cart/EmptyCart";
import { PaymentForm, type PaymentMessage } from "./PaymentForm";

type Props = {
  review: CheckoutReview;
  onEdit: () => void;
  onPay: (result: PaymentResult) => Promise<PaymentMessage | undefined>;
};

export function Review({ review, onEdit, onPay }: Props) {
  const { customer, quote } = review;
  const title = useRef<HTMLHeadingElement>(null);

  // A new review, or one with new amounts: take keyboard and screen reader users to its start.
  useEffect(() => {
    title.current?.focus();
    window.scrollTo(0, 0);
  }, [quote]);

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
            <Link to="/cart">Change cart</Link>
            <PaymentForm totalCents={quote.totalCents} onPay={onPay} />
          </CartSummary>
        </div>
      )}
    </>
  );
}
