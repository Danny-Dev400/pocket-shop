import type { ProductDetails } from "@pocket-shop/shared";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { getProduct } from "../../api/client";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { NotFound } from "../../components/NotFound";
import { QuantityPicker } from "../../components/QuantityPicker";
import { formatCents } from "../../lib/money";
import { usePageTitle } from "../../lib/usePageTitle";

export function ProductPage() {
  const { slug = "" } = useParams();
  return <Product key={slug} slug={slug} />;
}

function Product({ slug }: { slug: string }) {
  const { state, retry } = useRequest(`products/${slug}`, (signal) => getProduct(slug, signal));
  if (state.status === "loading") return <p role="status">Loading product…</p>;
  if (state.status === "missing") return <NotFound what="Product" />;
  if (state.status === "failed") return <LoadError what="this product" onRetry={retry} />;
  return <Details product={state.data} />;
}

function Details({ product }: { product: ProductDetails }) {
  const [wanted, setWanted] = useState(1);
  // Stock can drop while the page refreshes, so the choice never passes what is left.
  const quantity = Math.min(wanted, product.stock);
  usePageTitle(product.name);

  return (
    <>
      <Link to="/">All products</Link>
      <article className="details">
        <img src={product.image} alt="" width="200" height="200" />
        <div>
          <h1>{product.name}</h1>
          <p className="price">{formatCents(product.priceCents)}</p>
          <p>{product.description}</p>
          <p>
            <strong>{availability(product.stock)}</strong>
          </p>
          {product.stock > 0 && <QuantityPicker value={quantity} max={product.stock} onChange={setWanted} />}
        </div>
      </article>
    </>
  );
}

function availability(stock: number) {
  if (stock === 0) return "Sold out";
  return stock <= 5 ? `Only ${stock} left` : "In stock";
}
