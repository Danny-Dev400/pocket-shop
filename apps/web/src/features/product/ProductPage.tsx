import type { ProductDetails } from "@pocket-shop/shared";
import { Link, useParams } from "react-router";
import { getProduct } from "../../api/client";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { NotFound } from "../../components/NotFound";
import { formatCents } from "../../lib/money";
import { usePageTitle } from "../../lib/usePageTitle";
import { AddToCart } from "./AddToCart";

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
          {product.stock > 0 && <AddToCart product={product} />}
        </div>
      </article>
    </>
  );
}

function availability(stock: number) {
  if (stock === 0) return "Sold out";
  return stock <= 5 ? `Only ${stock} left` : "In stock";
}
