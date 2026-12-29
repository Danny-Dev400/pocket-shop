import { checkCustomer, type Customer, type CustomerErrors, type PaymentResult, type Receipt } from "@pocket-shop/shared";
import { useState } from "react";
import { ApiError, type CheckoutReview, postCheckout, postOrder } from "../../api/client";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { CartChanges } from "../cart/CartChanges";
import { CartSummary } from "../cart/CartSummary";
import { acceptQuote, getCart, toItems } from "../cart/cartStore";
import { EmptyCart } from "../cart/EmptyCart";
import { useCartQuote } from "../cart/useCartQuote";
import { DetailsForm } from "./DetailsForm";
import { closePurchase, openPurchase } from "./openPurchase";
import { OrderPaid } from "./OrderPaid";
import type { PaymentMessage } from "./PaymentForm";
import { Review } from "./Review";

const BLANK: Customer = { name: "", email: "", address: "", city: "", postalCode: "" };

export function CheckoutPage() {
  usePageTitle("Checkout");
  const { state, retry, isEmpty, changes, receipt: earlier, quote } = useCartQuote();
  const [customer, setCustomer] = useState(BLANK);
  const [review, setReview] = useState<CheckoutReview | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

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

  /** Pays for exactly what the review shows. Returns the message to show, or nothing when there is none. */
  async function pay({ customer, quote }: CheckoutReview, payment: PaymentResult): Promise<PaymentMessage | undefined> {
    const items = toItems(quote.lines);
    try {
      const paid = await postOrder({
        checkoutId: openPurchase(items),
        customer,
        items,
        totalCents: quote.totalCents,
        payment,
      });
      closePurchase({ paid: true });
      setReceipt(paid);
    } catch (error) {
      if (!(error instanceof ApiError)) return "failed";
      if (error.quote) {
        closePurchase({ paid: false });
        acceptQuote(error.quote);
        setReview({ customer, quote: error.quote });
        return;
      }
      if (error.status === 402) {
        closePurchase({ paid: false });
        return "declined";
      }
      return error.status === 504 ? "no_response" : "failed";
    }
  }

  if (receipt) return <OrderPaid receipt={receipt} />;
  if (earlier) return <OrderPaid receipt={earlier} earlier />;
  // An empty cart here means that it was paid for or emptied in another tab, unless the review explains it.
  if (review && (!isEmpty || review.quote.changes.length > 0)) {
    return <Review review={review} onEdit={() => setReview(null)} onPay={(payment) => pay(review, payment)} />;
  }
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
