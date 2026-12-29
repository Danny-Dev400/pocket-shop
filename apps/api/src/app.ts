import { Hono } from "hono";
import { admin } from "./routes/admin.js";
import { checkout } from "./routes/checkout.js";
import { health } from "./routes/health.js";
import { orders } from "./routes/orders.js";
import { products } from "./routes/products.js";

// Vercel runs this default export. Local development starts it from dev.ts.
const app = new Hono().basePath("/api");

app.route("/admin", admin);
app.route("/checkout", checkout);
app.route("/health", health);
app.route("/orders", orders);
app.route("/products", products);

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((error, c) => {
  console.error(error);
  return c.json({ error: "Something went wrong" }, 500);
});

export default app;
