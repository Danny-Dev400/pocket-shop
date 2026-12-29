import { Link, useParams } from "react-router";
import { getAdminProducts } from "../../api/adminClient";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { ProductForm } from "./ProductForm";

export function NewProductPage() {
  usePageTitle("New product");
  return (
    <>
      <Link to="/admin">All products</Link>
      <h1>New product</h1>
      <ProductForm />
    </>
  );
}

export function EditProductPage() {
  usePageTitle("Edit product");
  const { id = "" } = useParams();
  const { state, retry } = useRequest("admin/products", getAdminProducts, { remember: false });
  const product = state.status === "ready" ? state.data.find((entry) => String(entry.id) === id) : undefined;

  return (
    <>
      <Link to="/admin">All products</Link>
      <h1>Edit product</h1>
      {state.status === "loading" && <p role="status">Loading product…</p>}
      {(state.status === "failed" || state.status === "missing") && <LoadError what="this product" onRetry={retry} />}
      {state.status === "ready" && !product && <p>There is no product with this address.</p>}
      {product && <ProductForm key={product.id} product={product} />}
    </>
  );
}
