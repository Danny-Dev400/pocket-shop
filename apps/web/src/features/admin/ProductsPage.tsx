import { type AdminProduct, formatCents } from "@pocket-shop/shared";
import { Link, useLocation } from "react-router";
import { getAdminProducts } from "../../api/adminClient";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { ResetQaData } from "./ResetQaData";

export function ProductsPage() {
  usePageTitle("Admin products");
  const { state, retry } = useRequest("admin/products", getAdminProducts, { remember: false });
  const saved = (useLocation().state as { saved?: string } | null)?.saved;

  return (
    <>
      <div className="admin-head">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="button">
          New product
        </Link>
      </div>
      {saved && <p role="status">Saved: {saved}.</p>}
      {state.status === "loading" && <p role="status">Loading products…</p>}
      {(state.status === "failed" || state.status === "missing") && <LoadError what="the products" onRetry={retry} />}
      {state.status === "ready" && <ProductTable products={state.data} />}
      {state.status === "ready" && <ResetQaData onDone={retry} />}
    </>
  );
}

function ProductTable({ products }: { products: AdminProduct[] }) {
  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Price</th>
          <th scope="col">Stock</th>
          <th scope="col">For sale</th>
        </tr>
      </thead>
      <tbody>
        {products.map(({ id, name, priceCents, stock, active }) => (
          <tr key={id}>
            <th scope="row">
              <Link to={`/admin/products/${id}`}>{name}</Link>
            </th>
            <td>{formatCents(priceCents)}</td>
            <td>{stock}</td>
            <td>{active ? "Yes" : "No"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
