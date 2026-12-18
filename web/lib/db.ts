import { createHash } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { MIGRATIONS_SQL, SCHEMA_SQL } from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __dbReady: Promise<void> | undefined;
}

function getPool(): Pool {
  if (!globalThis.__pgPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const local = /localhost|127\.0\.0\.1/.test(url);
    globalThis.__pgPool = new Pool({
      connectionString: url,
      ssl: local ? undefined : { rejectUnauthorized: true },
      // A page load runs about a dozen small queries side by side; with fewer connections they queue up.
      max: 12,
      idleTimeoutMillis: 60_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalThis.__pgPool;
}

const camel = (k: string) => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
function camelRow<T>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const k in row) out[camel(k)] = row[k];
  return out as T;
}

type Runner = { query: (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }> };

export type Db = {
  q: <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;
  one: <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T | null>;
  run: (text: string, params?: unknown[]) => Promise<number>;
};

function wrap(r: Runner): Db {
  return {
    q: async <T,>(text: string, params?: unknown[]) => (await r.query(text, params)).rows.map((x) => camelRow<T>(x)),
    one: async <T,>(text: string, params?: unknown[]) => {
      const rows = (await r.query(text, params)).rows;
      return rows[0] ? camelRow<T>(rows[0]) : null;
    },
    run: async (text: string, params?: unknown[]) => (await r.query(text, params)).rowCount ?? 0,
  };
}

/**
 * Creates tables and seed data the first time the server touches the database.
 * A fingerprint of the schema and seed list is stored afterwards, so later cold starts
 * that find the same fingerprint skip straight to work with a single query.
 */
async function ensureReady(): Promise<void> {
  if (!globalThis.__dbReady) {
    globalThis.__dbReady = (async () => {
      const pool = getPool();
      const { seedIfEmpty, SEED_FINGERPRINT } = await import("./seed");
      const fingerprint = createHash("sha256").update(SCHEMA_SQL).update(MIGRATIONS_SQL).update(SEED_FINGERPRINT).digest("hex");
      const stored = await pool.query("SELECT value FROM app_settings WHERE key = 'schema_fingerprint'").catch(() => null);
      if (stored?.rows[0]?.value === fingerprint) return;
      const check = await pool.query("SELECT to_regclass('public.notifications') AS t");
      if (!check.rows[0].t) await pool.query(SCHEMA_SQL);
      await pool.query(MIGRATIONS_SQL);
      await seedIfEmpty(wrap(pool));
      await pool.query("INSERT INTO app_settings (key, value) VALUES ('schema_fingerprint', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [fingerprint]);
    })().catch((e) => {
      globalThis.__dbReady = undefined;
      throw e;
    });
  }
  return globalThis.__dbReady;
}

export async function db(): Promise<Db> {
  await ensureReady();
  return wrap(getPool());
}

export async function tx<T>(fn: (d: Db) => Promise<T>): Promise<T> {
  await ensureReady();
  const client: PoolClient = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(wrap(client));
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Builds a multi-row INSERT. Column names are fixed by callers, values are parameterised. */
export async function insertMany(d: Db, table: string, cols: string[], rows: unknown[][]): Promise<void> {
  if (!rows.length) return;
  const chunk = Math.max(1, Math.floor(60000 / cols.length));
  for (let s = 0; s < rows.length; s += chunk) {
    const part = rows.slice(s, s + chunk);
    const params: unknown[] = [];
    const tuples = part.map((r) => `(${r.map((v) => (params.push(v), `$${params.length}`)).join(",")})`);
    await d.run(`INSERT INTO ${table} (${cols.join(",")}) VALUES ${tuples.join(",")} ON CONFLICT DO NOTHING`, params);
  }
}

export const newId = () => crypto.randomUUID();
