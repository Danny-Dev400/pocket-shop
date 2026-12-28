// npm run db:reset: rebuilds the local database. It can never reach Neon.
import { rmSync } from "node:fs";
import { LOCAL_DATA, openLocalDb } from "./local.js";

rmSync(LOCAL_DATA, { recursive: true, force: true });
const { added, close } = await openLocalDb();
await close();
console.log(`Local database ready with ${added} sample products.`);
