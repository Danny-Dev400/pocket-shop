import { serve } from "@hono/node-server";
import app from "./app.js";
import { useDb } from "./db/client.js";
import { openLocalDb } from "./db/local.js";

const { db } = await openLocalDb();
useDb(db);

serve({ fetch: app.fetch, hostname: "127.0.0.1", port: 3001 }, ({ port }) => {
  console.log(`API ready on http://localhost:${port}/api/health`);
});
