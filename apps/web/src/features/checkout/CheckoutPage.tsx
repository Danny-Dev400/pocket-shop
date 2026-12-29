import { checkCustomer, type Customer, type CustomerErrors } from "@pocket-shop/shared";
import { useState } from "react";
import { ApiError, type CheckoutReview, postCheckout } from "../../api/client";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { CartChanges } from "../cart/CartChanges";
import { CartSummary } from "../cart/CartSummary";
import { acceptQuote, getCart } from "../cart/cartStore";
import { EmptyCart } from "../cart/EmptyCart";
import { useCartQuote } from "../cart/useCartQuote";
import { DetailsForm } from "./DetailsForm";
import { Review } from "./Review";

const BLANK: Customer = { name: "", email: "", address: "", city: "", postalCode: "" };

export function CheckoutPage() {
  usePageTitle("Checkout");
  const { state, retry, isEmpty, changes, quote } = useCartQuote();
  const [customer, setCustomer] = useState(BLANK);
  const [review, setReview] = useState<CheckoutReview | null>(null);

  /** Returns the messages to show, or nothing when the shopper can go on. */
  async function submit(): Promise<{ fields?: CustomerErrors; failed?: boolean }> {
    const { errors } = checkCustomer(customer);
    if (Object.keys(errors).length > 0) return { fields: errors };
    try {
      const answer = await postCheckout(customer, getCart());
      acceptQuote(answer.quote);
      setCustomer(answer.customer);
      setReview(answer);
      return {};
    } catch (error) {
      if (error instanceof ApiError && error.fields) return { fields: error.fields };
      return { failed: true };
    }
  }

  if (review) return <Review review={review} onEdit={() => setReview(null)} />;
  return (
    <>
      <h1>Checkout</h1>
      <CartChanges changes={changes} />
      {isEmpty ? (
        <EmptyCart />
      ) : quote ? (
        <div className="cart">
          <DetailsForm customer={customer} onChange={setCustomer} onSubmit={submit} />
          <CartSummary quote={quote} showProducts />
        </div>
      ) : state.status === "loading" ? (
        <p role="status">Loading your order…</p>
      ) : (
        <LoadError what="your order" onRetry={retry} />
      )}
    </>
  );
}
