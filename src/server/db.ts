import "server-only";
import { mkdirSync } from "node:fs";
import { createClient, type Client, type InArgs, type InStatement } from "@libsql/client";

const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id)`,
  `CREATE TABLE IF NOT EXISTS bookings (
    ref TEXT PRIMARY KEY,
    access_key TEXT NOT NULL,
    user_id TEXT,
    kind TEXT NOT NULL,
    item TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    guests INTEGER NOT NULL,
    units INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'requested',
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE INDEX IF NOT EXISTS bookings_user ON bookings (user_id)`,
  `CREATE INDEX IF NOT EXISTS bookings_item ON bookings (item, start_date)`,
  `CREATE TABLE IF NOT EXISTS orders (
    ref TEXT PRIMARY KEY,
    access_key TEXT NOT NULL,
    user_id TEXT,
    items TEXT NOT NULL,
    total INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'received',
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE INDEX IF NOT EXISTS orders_user ON orders (user_id)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    body TEXT NOT NULL,
    handled INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    email TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    href TEXT NOT NULL,
    read INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`,
  `CREATE INDEX IF NOT EXISTS notifications_user ON notifications (user_id, read)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    window INTEGER NOT NULL,
    count INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
];

async function connect(): Promise<Client> {
  const url = process.env.DATABASE_URL || "file:./data/travify.db";
  if (url === "file:./data/travify.db") mkdirSync("./data", { recursive: true });
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  if (url.startsWith("file:")) {
    await client.execute("PRAGMA journal_mode = WAL");
    await client.execute("PRAGMA busy_timeout = 5000");
  }
  await client.batch(schema, "write");
  return client;
}

// Kept on globalThis so hot reloads in development reuse one connection.
const store = globalThis as typeof globalThis & { travifyDb?: Promise<Client> };

function db() {
  store.travifyDb ??= connect().catch((error) => {
    store.travifyDb = undefined;
    throw error;
  });
  return store.travifyDb;
}

/** Runs a query and returns plain objects that can be passed to components. */
export async function query<T>(sql: string, args: InArgs = []): Promise<T[]> {
  const result = await (await db()).execute({ sql, args });
  return result.rows.map((row) => ({ ...row })) as T[];
}

/** Runs a change and returns the number of rows it touched. */
export async function run(sql: string, args: InArgs = []): Promise<number> {
  return (await (await db()).execute({ sql, args })).rowsAffected;
}

/** Runs several changes together. Either all of them apply or none do. */
export async function runAll(statements: InStatement[]) {
  await (await db()).batch(statements, "write");
}
