import { mkdirSync } from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/** Either driver: hosted Postgres in production, embedded PGlite locally. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

type Cached = { key: string; db: Promise<Db>; close: () => Promise<void> };
const globalForDb = globalThis as unknown as { __kairosDb?: Cached };

/**
 * Production: set DATABASE_URL to a hosted Postgres (Neon, Supabase, …).
 * `prepare: false` keeps it compatible with transaction-mode poolers.
 */
async function connectPostgres(url: string): Promise<Cached> {
  const [{ default: postgres }, { drizzle }] = await Promise.all([
    import("postgres"),
    import("drizzle-orm/postgres-js"),
  ]);
  const client = postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    prepare: false,
    connect_timeout: 5,
    idle_timeout: 20,
    onnotice: () => {},
  });
  const db = drizzle(client, { schema }) as unknown as Db;
  return { key: url, db: Promise.resolve(db), close: () => client.end({ timeout: 5 }) };
}

/**
 * Local development and tests: PGlite, Postgres compiled to WebAssembly and
 * running inside this process. No database server is needed. Migrations run
 * automatically the first time.
 */
async function connectPglite(dir: string): Promise<Cached> {
  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([
    import("@electric-sql/pglite"),
    import("drizzle-orm/pglite"),
    import("drizzle-orm/pglite/migrator"),
  ]);
  let dataDir: string | undefined;
  if (dir !== "memory://") {
    dataDir = path.resolve(dir);
    mkdirSync(dataDir, { recursive: true }); // PGlite does not create parent folders.
  }
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return { key: dir, db: Promise.resolve(db as unknown as Db), close: () => client.close() };
}

export function databaseKind(): "postgres" | "pglite" {
  return process.env.DATABASE_URL ? "postgres" : "pglite";
}

export async function getDb(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (!url && process.env.VERCEL) {
    // Serverless file systems are read-only and short-lived: PGlite cannot keep data there.
    throw new Error("DATABASE_URL is not set");
  }
  const key = url || process.env.PGLITE_DIR || ".data/pglite";
  const cached = globalForDb.__kairosDb;
  if (cached?.key === key) return cached.db;

  const pending = (url ? connectPostgres(url) : connectPglite(key)).catch((err) => {
    globalForDb.__kairosDb = undefined; // Allow a retry on the next request.
    throw err;
  });
  globalForDb.__kairosDb = {
    key,
    db: pending.then((c) => c.db),
    close: () => pending.then((c) => c.close()),
  };
  return globalForDb.__kairosDb.db;
}

/** Closes the connection (tests and scripts). */
export async function closeDb(): Promise<void> {
  const cached = globalForDb.__kairosDb;
  globalForDb.__kairosDb = undefined;
  await cached?.close().catch(() => {});
}
