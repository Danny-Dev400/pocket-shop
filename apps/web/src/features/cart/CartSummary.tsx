import { formatCents, type Quote } from "@pocket-shop/shared";
import type { ReactNode } from "react";
import { Amounts } from "../../components/Amounts";

type Props = { quote: Quote; showProducts?: boolean; children?: ReactNode };

export function CartSummary({ quote, showProducts = false, children }: Props) {
  const lines = quote.lines.map(({ product, quantity }) => ({ ...product, quantity }));
  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Summary</h2>
      <Amounts lines={showProducts ? lines : undefined} totals={quote} />
      {quote.toFreeShippingCents > 0 && <p>Add {formatCents(quote.toFreeShippingCents)} more for free shipping.</p>}
      {children}
    </section>
  );
}
