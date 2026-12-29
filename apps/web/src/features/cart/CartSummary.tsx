import { formatCents, type Quote } from "@pocket-shop/shared";
import type { ReactNode } from "react";

type Props = { quote: Quote; showProducts?: boolean; children?: ReactNode };

export function CartSummary({ quote, showProducts = false, children }: Props) {
  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Summary</h2>
      {showProducts && (
        <ul>
          {quote.lines.map(({ product, quantity }) => (
            <li key={product.slug}>
              <span>
                {quantity} × {product.name}
              </span>
              <span>{formatCents(product.priceCents * quantity)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCents(quote.subtotalCents)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{quote.shippingCents === 0 ? "Free" : formatCents(quote.shippingCents)}</dd>
        </div>
        <div className="total">
          <dt>Total</dt>
          <dd>{formatCents(quote.totalCents)}</dd>
        </div>
      </dl>
      {quote.toFreeShippingCents > 0 && <p>Add {formatCents(quote.toFreeShippingCents)} more for free shipping.</p>}
      {children}
    </section>
  );
}
