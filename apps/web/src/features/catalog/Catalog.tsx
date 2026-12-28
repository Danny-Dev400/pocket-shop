import type { ProductSummary } from "@pocket-shop/shared";
import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { getProducts } from "../../api/client";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { ProductCard } from "./ProductCard";

export function Catalog() {
  const { state, retry } = useRequest("products", getProducts);
  return (
    <section className="catalog" aria-labelledby="catalog-title">
      <div className="catalog-inner">
        {state.status === "ready" && state.data.length > 0 ? (
          <ProductList products={state.data} />
        ) : (
          <>
            <h2 id="catalog-title">Products</h2>
            {state.status === "loading" && <p role="status">Loading products…</p>}
            {state.status === "ready" && <p>There are no products for sale right now.</p>}
            {state.status === "failed" && <LoadError what="the products" onRetry={retry} />}
          </>
        )}
      </div>
    </section>
  );
}

function ProductList({ products }: { products: ProductSummary[] }) {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const input = useRef<HTMLInputElement>(null);
  const wanted = search.trim().toLowerCase();
  const found = products.filter((product) => product.name.toLowerCase().includes(wanted));

  /** Mirrors the search in the address, so it survives going to a product and back. */
  function changeSearch(text: string) {
    setSearch(text);
    setParams(text ? { q: text } : {}, { replace: true, preventScrollReset: true });
  }

  function clear() {
    changeSearch("");
    input.current?.focus();
  }

  return (
    <>
      <div className="catalog-head">
        <h2 id="catalog-title">Products</h2>
        <label>
          Search by name
          <input ref={input} type="search" value={search} onChange={(event) => changeSearch(event.target.value)} />
        </label>
      </div>
      <p role="status" className={found.length > 0 ? "visually-hidden" : undefined}>
        {found.length > 0 ? `${found.length} of ${products.length} products shown` : "No products found"}
      </p>
      {found.length > 0 ? (
        <ul className="products">
          {found.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      ) : (
        <button type="button" onClick={clear}>
          Clear search
        </button>
      )}
    </>
  );
}
