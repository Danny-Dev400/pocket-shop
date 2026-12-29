import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration } from "react-router";
import { NotFound } from "./components/NotFound";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { CartPage } from "./features/cart/CartPage";
import { CheckoutPage } from "./features/checkout/CheckoutPage";
import { HomePage } from "./features/home/HomePage";
import { FindOrderPage } from "./features/orders/FindOrderPage";
import { ProductPage } from "./features/product/ProductPage";

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <InnerPage />,
        children: [
          { path: "products/:slug", element: <ProductPage /> },
          { path: "cart", element: <CartPage /> },
          { path: "checkout", element: <CheckoutPage /> },
          { path: "orders", element: <FindOrderPage /> },
          { path: "*", element: <NotFound what="Page" /> },
        ],
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}

function Shell() {
  return (
    <>
      <Outlet />
      <SiteFooter />
      <ScrollRestoration />
    </>
  );
}

function InnerPage() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <div className="page-inner">
          <Outlet />
        </div>
      </main>
    </>
  );
}
