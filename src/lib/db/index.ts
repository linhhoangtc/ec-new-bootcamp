import "server-only";
import { mkdirSync } from "node:fs";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import * as schema from "./schema";
import { seedDemo } from "./seed";

// Local: an embedded Postgres (PGlite) stored in ./.data, nothing to install or pay for.
// Deployed: set DATABASE_URL to any Postgres (Supabase free tier, Neon free tier, ...).

type DB = ReturnType<typeof drizzlePglite<typeof schema>>;

type Holder = { db: DB; ready: Promise<void> };
const g = globalThis as unknown as { __ecnewDb?: Holder };

function create(): Holder {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new Pool({ connectionString: url, max: 5 });
    const db = drizzlePg(pool, { schema }) as unknown as DB;
    const ready = pool.query(schema.DDL).then(() => seedIfEmpty(db));
    return { db, ready };
  }
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzlePglite(client, { schema });
  const ready = client.exec(schema.DDL).then(() => seedIfEmpty(db));
  return { db, ready };
}

async function seedIfEmpty(db: DB) {
  if (process.env.SEED_DEMO === "false") return;
  const existing = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
  if (existing.length === 0) await seedDemo(db);
}

export async function getDb(): Promise<DB> {
  if (!g.__ecnewDb) g.__ecnewDb = create();
  const holder = g.__ecnewDb;
  try {
    await holder.ready;
  } catch (err) {
    g.__ecnewDb = undefined; // let the next request retry
    throw err;
  }
  return holder.db;
}

export { schema };
export type { DB };
