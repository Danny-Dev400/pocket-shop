import type { ProductSummary } from "@pocket-shop/shared";
import { Link } from "react-router";
import { QuantityPicker } from "../../components/QuantityPicker";
import { formatCents } from "../../lib/money";

type Props = {
  product: ProductSummary;
  quantity: number;
  onChange: (quantity: number) => void;
  onRemove: () => void;
};

export function CartLine({ product, quantity, onChange, onRemove }: Props) {
  return (
    <li className="cart-line">
      <img src={product.image} alt="" width="200" height="200" />
      <div>
        <h2>
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h2>
        <p>{formatCents(product.priceCents)} each</p>
        <QuantityPicker of={product.name} value={quantity} max={product.stock} onChange={onChange} />
        <button type="button" className="text-button" aria-label={`Remove ${product.name}`} onClick={onRemove}>
          Remove
        </button>
      </div>
      <p className="line-total">{formatCents(product.priceCents * quantity)}</p>
    </li>
  );
}
