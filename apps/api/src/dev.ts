import { serve } from "@hono/node-server";
import { DEV_PASSWORD } from "./admin/auth.js";
import app from "./app.js";
import { useDb } from "./db/client.js";
import { openLocalDb } from "./db/local.js";

process.env.ADMIN_PASSWORD ??= DEV_PASSWORD;

const { db } = await openLocalDb();
useDb(db);

serve({ fetch: app.fetch, hostname: "127.0.0.1", port: 3001 }, ({ port }) => {
  console.log(`API ready on http://localhost:${port}/api/health`);
});
