import type { Health } from "@pocket-shop/shared";
import { Hono } from "hono";
import root from "../../../../package.json" with { type: "json" };
import { getDb } from "../db/client.js";
import { products } from "../db/schema.js";
import { environmentOf } from "../shared.js";

export const health = new Hono().get("/", async (c) => {
  c.header("Cache-Control", "no-store");
  const online = await databaseAnswers();
  return c.json<Health>(
    {
      status: online ? "ok" : "degraded",
      database: online ? "online" : "offline",
      environment: environmentOf(process.env),
      version: root.version,
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    },
    online ? 200 : 503,
  );
});

/** Reads a real table, so it also catches a missing migration. */
async function databaseAnswers() {
  try {
    await getDb().select({ id: products.id }).from(products).limit(1);
    return true;
  } catch (error) {
    console.error("Database check failed:", error);
    return false;
  }
}
