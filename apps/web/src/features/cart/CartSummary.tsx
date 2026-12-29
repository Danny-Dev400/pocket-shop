import type { orderTotals } from "@pocket-shop/shared";
import { formatCents } from "../../lib/money";

export function CartSummary({ totals }: { totals: ReturnType<typeof orderTotals> }) {
  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Summary</h2>
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCents(totals.subtotalCents)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{totals.shippingCents === 0 ? "Free" : formatCents(totals.shippingCents)}</dd>
        </div>
        <div className="total">
          <dt>Total</dt>
          <dd>{formatCents(totals.totalCents)}</dd>
        </div>
      </dl>
      {totals.toFreeShippingCents > 0 && <p>Add {formatCents(totals.toFreeShippingCents)} more for free shipping.</p>}
    </section>
  );
}
