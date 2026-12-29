import type { Receipt } from "@pocket-shop/shared";
import { type SubmitEvent, useRef, useState } from "react";
import { ApiError, findOrder } from "../../api/client";
import { usePageTitle } from "../../lib/usePageTitle";
import { OrderDetails } from "./OrderDetails";

const MESSAGES = {
  incomplete: "Enter both the order number and the email.",
  // One message for every mismatch, so nobody can learn which of the two was right.
  missing: "We could not find an order with that number and email. Check both and try again.",
  failed: "We could not search right now. Please try again.",
};

export function FindOrderPage() {
  usePageTitle("Find an order");
  const [order, setOrder] = useState<Receipt | null>(null);
  const [problem, setProblem] = useState<keyof typeof MESSAGES>();
  const [searching, setSearching] = useState(false);
  // Only the answer to the latest search counts.
  const latest = useRef(0);

  async function search(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const number = String(form.get("number")).trim();
    const email = String(form.get("email")).trim();
    const attempt = ++latest.current;
    setOrder(null);
    setProblem(number && email ? undefined : "incomplete");
    if (!number || !email) return;

    setSearching(true);
    try {
      const found = await findOrder(number, email);
      if (attempt === latest.current) setOrder(found);
    } catch (error) {
      if (attempt !== latest.current) return;
      setProblem(error instanceof ApiError && error.status === 404 ? "missing" : "failed");
    } finally {
      if (attempt === latest.current) setSearching(false);
    }
  }

  return (
    <>
      <h1>Find an order</h1>
      <p>Use the order number and the email you gave when you paid.</p>
      <form className="find-order" noValidate onSubmit={search}>
        <div className="field">
          <label htmlFor="number">Order number</label>
          <input id="number" name="number" placeholder="PS-" autoComplete="off" autoCapitalize="characters" required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <button type="submit">{searching ? "Searching…" : "Find order"}</button>
      </form>
      <div role="status">
        {problem && <p className="find-problem">{MESSAGES[problem]}</p>}
        {order && <OrderDetails order={order} />}
      </div>
    </>
  );
}
