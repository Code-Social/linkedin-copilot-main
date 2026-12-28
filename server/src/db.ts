import fs from "node:fs";
import path from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

// Storage has two drivers behind one small async API:
// - Postgres over HTTP (Neon / Netlify DB) when DATABASE_URL or NETLIFY_DATABASE_URL is set.
// - A local SQLite file otherwise (default <repo-root>/data/copilot.db).
// Queries are written with `?` placeholders; the Postgres driver rewrites them to $1, $2, ...

export type Row = Record<string, unknown>;

interface Driver {
  all(sql: string, params?: unknown[]): Promise<Row[]>;
  run(sql: string, params?: unknown[]): Promise<void>;
  transaction<T>(fn: (txDriver: Driver) => Promise<T>): Promise<T>;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS samples (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    posted_on TEXT,
    topic TEXT,
    reactions INTEGER,
    comments INTEGER,
    reposts INTEGER,
    feedback TEXT,
    notes TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ideas (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'idea',
    notes TEXT,
    hook TEXT,
    links TEXT,
    tags TEXT,
    priority TEXT NOT NULL DEFAULT 'medium',
    scheduled_for TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS drafts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    idea_id TEXT,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'drafting',
    scheduled_for TEXT,
    posted_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
];

export class ConfigError extends Error {}

const databaseUrl = () => process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;

async function postgresDriver(url: string): Promise<Driver> {
  const { neon, Client } = await import("@neondatabase/serverless");
  const sql = neon(url);
  const toPg = (q: string) => {
    let i = 0;
    return q.replace(/\?/g, () => `$${++i}`);
  };
  for (const stmt of SCHEMA) await sql.query(stmt);
  return {
    all: async (q, params = []) => (await sql.query(toPg(q), params)) as Row[],
    run: async (q, params = []) => {
      await sql.query(toPg(q), params);
    },
    transaction: async (fn) => {
      const client = new Client(url);
      await client.connect();
      const txDriver: Driver = {
        all: async (q, params = []) => (await client.query(toPg(q), params)).rows as Row[],
        run: async (q, params = []) => {
          await client.query(toPg(q), params);
        },
        transaction: async (inner) => inner(txDriver),
      };
      try {
        await client.query("BEGIN");
        const result = await fn(txDriver);
        await client.query("COMMIT");
        return result;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        await client.end().catch(() => {});
      }
    },
  };
}

async function sqliteDriver(): Promise<Driver> {
  const defaultFile = path.resolve(import.meta.dirname, "../../data/copilot.db");
  const file = process.env.DATABASE_PATH || defaultFile;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.accessSync(path.dirname(file), fs.constants.W_OK);
  } catch {
    throw new ConfigError(
      "No writable database. Set DATABASE_URL to a Postgres database such as Neon or Netlify DB, or set DATABASE_PATH to a writable location.",
    );
  }
  const { DatabaseSync } = await import("node:sqlite");
  const conn = new DatabaseSync(file);
  conn.exec("PRAGMA journal_mode = WAL;");
  for (const stmt of SCHEMA) conn.exec(stmt);
  const bind = (params: unknown[]) => params.map((p) => (p === undefined ? null : p)) as (string | number | null)[];
  let txQueue: Promise<unknown> = Promise.resolve();
  const baseDriver: Driver = {
    all: async (q, params = []) => conn.prepare(q).all(...bind(params)) as Row[],
    run: async (q, params = []) => {
      conn.prepare(q).run(...bind(params));
    },
    transaction: <T>(fn: (txDriver: Driver) => Promise<T>): Promise<T> => {
      const runTx = async () => {
        conn.exec("BEGIN IMMEDIATE");
        try {
          const result = await fn(baseDriver);
          conn.exec("COMMIT");
          return result;
        } catch (err) {
          try {
            conn.exec("ROLLBACK");
          } catch {
            // ignore rollback error if SQLite already rolled back
          }
          throw err;
        }
      };
      const next = txQueue.then(runTx, runTx);
      txQueue = next.catch(() => {});
      return next;
    },
  };
  return baseDriver;
}

let dbPromise: Promise<Driver> | undefined;
const txStorage = new AsyncLocalStorage<Driver>();

function driver(): Promise<Driver> {
  if (!dbPromise) {
    const url = databaseUrl();
    dbPromise = (url ? postgresDriver(url) : sqliteDriver()).catch((err) => {
      dbPromise = undefined;
      throw err;
    });
  }
  return dbPromise;
}

async function activeDriver(): Promise<Driver> {
  return txStorage.getStore() ?? (await driver());
}

export const db = {
  all: async (q: string, params?: unknown[]) => (await activeDriver()).all(q, params),
  get: async (q: string, params?: unknown[]) => (await (await activeDriver()).all(q, params))[0] as Row | undefined,
  run: async (q: string, params?: unknown[]) => (await activeDriver()).run(q, params),
  transaction: async <T>(fn: () => Promise<T>): Promise<T> => {
    const active = txStorage.getStore();
    if (active) return fn();
    const d = await driver();
    return d.transaction((txDriver) => txStorage.run(txDriver, fn));
  },
};

export type PatchColumn = string | { col: string; encode?: (v: unknown) => unknown };

export function buildPatch(
  patch: Record<string, unknown>,
  columns: Record<string, PatchColumn>,
): { sets: string[]; values: unknown[] } {
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [key, spec] of Object.entries(columns)) {
    const val = patch[key];
    if (val === undefined) continue;
    const col = typeof spec === "string" ? spec : spec.col;
    sets.push(`${col} = ?`);
    values.push(typeof spec === "object" && spec.encode ? spec.encode(val) : val);
  }
  return { sets, values };
}

export const newId = () => randomUUID();
export const now = () => new Date().toISOString();

export function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
