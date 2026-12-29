import { Link, useSearchParams } from "react-router";
import { getAdminOrders } from "../../api/adminClient";
import { useRequest } from "../../api/useRequest";
import { LoadError } from "../../components/LoadError";
import { usePageTitle } from "../../lib/usePageTitle";
import { OrderDetails } from "../orders/OrderDetails";

export function OrdersPage() {
  usePageTitle("Admin orders");
  const [params] = useSearchParams();
  const page = /^[1-9]\d{0,5}$/.test(params.get("page") ?? "") ? Number(params.get("page")) : 1;
  return (
    <>
      <h1>Orders</h1>
      <Orders key={page} page={page} />
    </>
  );
}

function Orders({ page }: { page: number }) {
  const { state, retry } = useRequest(`admin/orders/${page}`, (signal) => getAdminOrders(String(page), signal), {
    remember: false,
  });
  if (state.status === "loading") return <p role="status">Loading orders…</p>;
  if (state.status !== "ready") return <LoadError what="the orders" onRetry={retry} />;
  const { orders, hasMore } = state.data;

  return (
    <>
      {orders.length === 0 && <p>{page === 1 ? "There are no orders yet." : "There are no more orders."}</p>}
      <ul className="admin-orders">
        {orders.map((order) => (
          <li key={order.number}>
            <OrderDetails order={order} showTime />
            <address>
              {order.name}
              <br />
              {order.email}
              <br />
              {order.address}
              <br />
              {order.city}, {order.postalCode}
            </address>
          </li>
        ))}
      </ul>
      {(page > 1 || hasMore) && (
        <nav className="pages" aria-label="Order pages">
          {page > 1 && <Link to={`?page=${page - 1}`}>Newer orders</Link>}
          {hasMore && <Link to={`?page=${page + 1}`}>Older orders</Link>}
        </nav>
      )}
    </>
  );
}
