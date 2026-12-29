import type { Receipt } from "@pocket-shop/shared";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { usePageTitle } from "../../lib/usePageTitle";
import { OrderDetails } from "../orders/OrderDetails";

type Props = {
  receipt: Receipt;
  /** Paid in an attempt that never got an answer. */
  earlier?: boolean;
};

export function OrderPaid({ receipt, earlier = false }: Props) {
  usePageTitle("Order paid");
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus();
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <h1 ref={title} tabIndex={-1}>
        Thank you
      </h1>
      {earlier && <p>Your last payment did go through, so we have not charged you again.</p>}
      <p>
        Your order is paid. Keep its number: with it and your email you can <Link to="/orders">find it later</Link>.
      </p>
      <OrderDetails order={receipt} />
      <p>This is a demo, so nothing will be delivered.</p>
      <Link to="/">See all products</Link>
    </>
  );
}
