import type { Health } from "@pocket-shop/shared";
import { Hono } from "hono";
import root from "../../../../package.json" with { type: "json" };

export const health = new Hono().get("/", (c) => {
  c.header("Cache-Control", "no-store");
  return c.json<Health>({
    status: "ok",
    version: root.version,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
  });
});
