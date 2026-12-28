import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./schema.js";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

let current: Db | undefined;

/** Local development passes its own database here. Everywhere else DATABASE_URL is used. */
export function useDb(db: Db) {
  current = db;
}

export function getDb(): Db {
  return (current ??= connect());
}

function connect(): Db {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 10_000 });
  // A dropped idle connection must not take the whole function down.
  pool.on("error", (error) => console.error("Idle database connection failed:", error.message));
  attachDatabasePool(pool);
  return drizzle(pool, { schema });
}
