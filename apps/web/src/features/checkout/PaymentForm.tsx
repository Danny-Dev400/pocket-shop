import { formatCents, type PaymentResult } from "@pocket-shop/shared";
import { type SubmitEvent, useRef, useState } from "react";

const RESULTS: Record<PaymentResult, string> = {
  approved: "Approved",
  declined: "Declined",
  no_response: "No response",
};

const MESSAGES = {
  declined: "The payment was declined. You have not been charged, and your cart is still here.",
  no_response: "The payment did not answer. Try again: you will not be charged twice.",
  failed: "We could not reach the shop. Try again: you will not be charged twice.",
};

export type PaymentMessage = keyof typeof MESSAGES;

type Props = { totalCents: number; onPay: (result: PaymentResult) => Promise<PaymentMessage | undefined> };

export function PaymentForm({ totalCents, onPay }: Props) {
  const [result, setResult] = useState<PaymentResult>("approved");
  const [message, setMessage] = useState<PaymentMessage>();
  const [paying, setPaying] = useState(false);
  // Changes at once, unlike state, so the second click of a double click is ignored.
  const busy = useRef(false);

  async function pay(event: SubmitEvent) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPaying(true);
    setMessage(undefined);
    const problem = await onPay(result);
    busy.current = false;
    setPaying(false);
    setMessage(problem);
  }

  return (
    <form className="payment" onSubmit={pay}>
      <fieldset>
        <legend>Simulated payment</legend>
        <p>No money moves. Choose how the payment should end.</p>
        {(Object.keys(RESULTS) as PaymentResult[]).map((option) => (
          <label key={option}>
            <input
              type="radio"
              name="payment"
              value={option}
              checked={result === option}
              onChange={() => setResult(option)}
            />
            {RESULTS[option]}
          </label>
        ))}
      </fieldset>
      {message && (
        <p role="alert" className="payment-problem">
          {MESSAGES[message]}
        </p>
      )}
      <button type="submit" aria-disabled={paying}>
        {paying ? "Paying…" : `Pay ${formatCents(totalCents)}`}
      </button>
    </form>
  );
}
