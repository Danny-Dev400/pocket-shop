import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { MIGRATIONS } from "./migrations.js";
import * as schema from "./schema.js";
import { seedIfEmpty } from "./seed.js";

export const LOCAL_DATA = fileURLToPath(new URL("../../.data", import.meta.url));

/** Postgres inside this process, stored in apps/api/.data. Nothing to install. */
export async function openLocalDb() {
  mkdirSync(LOCAL_DATA, { recursive: true });
  const client = new PGlite(LOCAL_DATA);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  const added = await seedIfEmpty(db);
  return { db, added, close: () => client.close() };
}
