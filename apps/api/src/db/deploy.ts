// Runs during every Vercel build, before the new version goes live.
// Previews get their own Neon branch, so they never change production data.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { MIGRATIONS } from "./migrations.js";
import * as schema from "./schema.js";
import { seedIfEmpty } from "./seed.js";

// Migrations need a direct connection, without Neon's connection pooler.
const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is missing. Connect the Neon database to this Vercel environment.");
  process.exit(1);
}

const client = new Client({ connectionString, connectionTimeoutMillis: 20_000 });
await client.connect();
try {
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  console.log(`Database is up to date. Sample products added: ${await seedIfEmpty(db)}.`);
} finally {
  await client.end();
}
