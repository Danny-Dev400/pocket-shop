import { formatCents } from "@pocket-shop/shared";

type Props = {
  lines?: { name: string; priceCents: number; quantity: number }[];
  totals: { subtotalCents: number; shippingCents: number; totalCents: number };
};

export function Amounts({ lines, totals }: Props) {
  return (
    <>
      {lines && (
        <ul>
          {lines.map(({ name, priceCents, quantity }, i) => (
            <li key={i}>
              <span>
                {quantity} × {name}
              </span>
              <span>{formatCents(priceCents * quantity)}</span>
            </li>
          ))}
        </ul>
      )}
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
    </>
  );
}
