import { Hono } from "hono";
import { health } from "./routes/health.js";

// Vercel runs this default export. Local development starts it from dev.ts.
const app = new Hono().basePath("/api");

app.route("/health", health);

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((error, c) => {
  console.error(error);
  return c.json({ error: "Something went wrong" }, 500);
});

export default app;
