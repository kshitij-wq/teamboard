import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { databaseUrl, DatabaseUnavailable } from "./config";

/** Bump when DDL changes; the DDL then runs once on the next request instead of on every cold start. */
export const SCHEMA_VERSION = "2";

export const DDL = `
-- One implicit transaction: give up quickly instead of queueing behind a stuck lock forever.
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE SCHEMA IF NOT EXISTS teamboard;
CREATE TABLE IF NOT EXISTS teamboard.users (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', title TEXT, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teamboard.projects (
  id SERIAL PRIMARY KEY, key TEXT NOT NULL UNIQUE, name TEXT NOT NULL, description TEXT,
  next_number INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teamboard.clients (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teamboard.issues (
  id SERIAL PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES teamboard.projects(id), number INTEGER NOT NULL,
  title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT 'feature',
  status TEXT NOT NULL DEFAULT 'todo', priority TEXT NOT NULL DEFAULT 'medium',
  environment TEXT NOT NULL DEFAULT 'local', assignee_id INTEGER REFERENCES teamboard.users(id) ON DELETE SET NULL,
  reporter_id INTEGER REFERENCES teamboard.users(id) ON DELETE SET NULL,
  client_id INTEGER REFERENCES teamboard.clients(id) ON DELETE SET NULL,
  due_date TEXT, points INTEGER, position DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE(project_id, number));
CREATE TABLE IF NOT EXISTS teamboard.comments (
  id SERIAL PRIMARY KEY, issue_id INTEGER NOT NULL REFERENCES teamboard.issues(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES teamboard.users(id) ON DELETE SET NULL, body TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'web', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teamboard.activity (
  id SERIAL PRIMARY KEY, issue_id INTEGER REFERENCES teamboard.issues(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES teamboard.users(id) ON DELETE SET NULL, source TEXT NOT NULL DEFAULT 'web',
  action TEXT NOT NULL, detail TEXT, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teamboard.standups (
  id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES teamboard.users(id) ON DELETE CASCADE, date TEXT NOT NULL,
  yesterday TEXT NOT NULL DEFAULT '', today TEXT NOT NULL DEFAULT '', blockers TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'web', meeting_title TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  UNIQUE(user_id, date));
CREATE INDEX IF NOT EXISTS idx_issues_status ON teamboard.issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_assignee ON teamboard.issues(assignee_id);
CREATE INDEX IF NOT EXISTS idx_activity_issue ON teamboard.activity(issue_id);
CREATE INDEX IF NOT EXISTS idx_activity_created ON teamboard.activity(created_at);
-- v2: Google sign-in
ALTER TABLE teamboard.users ADD COLUMN IF NOT EXISTS google_sub TEXT UNIQUE;
ALTER TABLE teamboard.users ALTER COLUMN password_hash DROP NOT NULL;
CREATE TABLE IF NOT EXISTS teamboard.meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO teamboard.meta (key, value) VALUES ('schema', '${SCHEMA_VERSION}')
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
`;

export type DB = NodePgDatabase<typeof schema>;

const g = globalThis as unknown as { __pool?: Pool; __db?: DB; __dbReady?: Promise<void> };

/**
 * node-postgres pool. Each client runs one query at a time (no pipelining), which is what Supabase's
 * transaction pooler (port 6543) expects; concurrent queries on one postgres.js connection stalled there.
 */
export function connect(url = databaseUrl()) {
  const supabase = /supabase\.(co|com)/.test(url);
  const pool = new Pool({
    connectionString: url,
    // Encrypt traffic to Supabase. Its pooler certificate isn't in Node's default CA store, so we don't pin it.
    ssl: supabase ? { rejectUnauthorized: false } : undefined,
    max: process.env.VERCEL ? 5 : 10,
    // Serverless instances pause between requests: release idle sockets quickly so a resumed
    // instance never reuses a connection the pooler already closed.
    idleTimeoutMillis: process.env.VERCEL ? 5_000 : 20_000,
    connectionTimeoutMillis: 8_000,
    query_timeout: 20_000, // client-side: a stalled query errors instead of hanging the page
    application_name: "teamboard",
    allowExitOnIdle: true,
  });
  pool.on("error", (e) => console.error("[db] idle client error", e.message)); // don't crash on dropped idle sockets
  return pool;
}

/** Lazily connects and creates tables on first use. Every DB access goes through this. */
export async function ready(): Promise<DB> {
  const url = databaseUrl();
  if (!url) throw new DatabaseUnavailable("DATABASE_URL is not set");
  if (!g.__pool) {
    g.__pool = connect(url);
    g.__db = drizzle(g.__pool, { schema });
  }
  if (!g.__dbReady) {
    const pool = g.__pool;
    g.__dbReady = (async () => {
      // One cheap query on cold start; the full DDL only when the schema is missing or outdated.
      const version = await pool
        .query<{ value: string }>("SELECT value FROM teamboard.meta WHERE key = 'schema'")
        .then((r) => r.rows[0]?.value)
        .catch(() => undefined);
      if (version !== SCHEMA_VERSION) await pool.query(DDL);
    })();
    g.__dbReady.catch(() => { g.__dbReady = undefined; });
  }
  try {
    await g.__dbReady;
  } catch (e) {
    throw new DatabaseUnavailable(e instanceof Error ? e.message : String(e));
  }
  return g.__db!;
}

export const now = () => new Date().toISOString();
