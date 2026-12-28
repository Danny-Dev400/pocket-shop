import type { ProductSummary } from "@pocket-shop/shared";
import { useRef, useState } from "react";
import { ProductCard } from "./ProductCard";
import { useProducts } from "./useProducts";

export function Catalog() {
  const { state, retry } = useProducts();
  return (
    <section className="catalog" aria-labelledby="catalog-title">
      <div className="catalog-inner">
        {state.status === "ready" && state.products.length > 0 ? (
          <ProductList products={state.products} />
        ) : (
          <>
            <h2 id="catalog-title">Products</h2>
            {state.status === "loading" && <p role="status">Loading products…</p>}
            {state.status === "ready" && <p>There are no products for sale right now.</p>}
            {state.status === "failed" && (
              <div role="alert">
                <p>We could not load the products. Check your connection and try again.</p>
                <button type="button" onClick={retry}>
                  Try again
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function ProductList({ products }: { products: ProductSummary[] }) {
  const [search, setSearch] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const wanted = search.trim().toLowerCase();
  const found = products.filter((product) => product.name.toLowerCase().includes(wanted));

  function clear() {
    setSearch("");
    input.current?.focus();
  }

  return (
    <>
      <div className="catalog-head">
        <h2 id="catalog-title">Products</h2>
        <label>
          Search by name
          <input ref={input} type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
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
