import type { ProductSummary } from "@pocket-shop/shared";
import { Link } from "react-router";
import { formatCents } from "../../lib/money";

export function ProductCard({ product }: { product: ProductSummary }) {
  const soldOut = product.stock === 0;
  return (
    <li className={soldOut ? "product sold-out" : "product"}>
      <Link to={`/products/${product.slug}`}>
        <img src={product.image} alt="" width="200" height="200" />
        <h3>{product.name}</h3>
        <p>
          {formatCents(product.priceCents)}
          {soldOut && <strong>Sold out</strong>}
        </p>
      </Link>
    </li>
  );
}
