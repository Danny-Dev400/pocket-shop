import { Hono } from "hono";
import { requireAdmin, signIn, signOut } from "../admin/auth.js";
import { listOrders } from "../admin/orders.js";
import { createProduct, listProducts, updateProduct } from "../admin/products.js";
import { resetQaData } from "../db/reset-qa.js";
import { limitBody, readBody } from "../requests.js";
import { type AdminOrdersPage, type AdminProduct, checkProduct, environmentOf } from "../shared.js";

export const admin = new Hono();

admin.use("*", limitBody, async (c, next) => {
  c.header("Cache-Control", "no-store");
  // Another site can make a browser send a form, but not JSON.
  if (c.req.method !== "GET" && !c.req.header("content-type")?.startsWith("application/json")) {
    return c.json({ error: "Send JSON" }, 415);
  }
  await next();
});

admin.post("/sign-in", async (c) => {
  const { password } = await readBody(c);
  const outcome = await signIn(c, password);
  if (outcome.result === "ok") return c.json({ ok: true });
  if (outcome.result === "locked") {
    c.header("Retry-After", String(outcome.minutes * 60));
    return c.json({ error: "locked", minutes: outcome.minutes }, 429);
  }
  return c.json({ error: outcome.result }, outcome.result === "wrong_password" ? 401 : 503);
});

// Everything below needs a session, including routes added later.
admin.use("*", requireAdmin);

admin.get("/session", (c) => c.json({ ok: true }));

admin.post("/sign-out", async (c) => {
  await signOut(c);
  return c.json({ ok: true });
});

admin.get("/products", async (c) => c.json<AdminProduct[]>(await listProducts()));

admin.post("/products", async (c) => {
  const { product, errors } = checkProduct(await readBody(c));
  if (Object.keys(errors).length > 0) return c.json({ error: "Check the product", fields: errors }, 422);
  return c.json<AdminProduct>(await createProduct(product), 201);
});

admin.put("/products/:id{[0-9]{1,9}}", async (c) => {
  const body = await readBody(c);
  const { product, errors } = checkProduct(body);
  if (Object.keys(errors).length > 0) return c.json({ error: "Check the product", fields: errors }, 422);
  if (!Number.isInteger(body.seenStock)) return c.json({ error: "Invalid stock" }, 400);
  const outcome = await updateProduct(Number(c.req.param("id")), product, body.seenStock as number);
  if (outcome.result === "missing") return c.json({ error: "Product not found" }, 404);
  if (outcome.result === "stock_changed") return c.json({ error: "stock_changed", stock: outcome.stock }, 409);
  return c.json<AdminProduct>(outcome.product);
});

admin.post("/reset", async (c) => {
  if (environmentOf(process.env) !== "qa") return c.notFound();
  return c.json({ products: await resetQaData() });
});

admin.get("/orders", async (c) => {
  const page = c.req.query("page") ?? "1";
  return /^[1-9]\d{0,5}$/.test(page) ? c.json<AdminOrdersPage>(await listOrders(Number(page))) : c.notFound();
});
