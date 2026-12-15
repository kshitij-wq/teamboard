import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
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

export type DB = PostgresJsDatabase<typeof schema>;

const g = globalThis as unknown as { __pg?: postgres.Sql; __db?: DB; __dbReady?: Promise<void> };

export function connect(url = databaseUrl()) {
  return postgres(url, {
    // Supabase's transaction pooler (port 6543), which suits serverless, does not support prepared statements.
    prepare: false,
    // Serverless instances are paused between requests: drop idle sockets quickly so a resumed instance
    // never writes to a connection the pooler already closed (that shows up as a hang, not an error).
    max: process.env.VERCEL ? 3 : 5,
    idle_timeout: process.env.VERCEL ? 5 : 20,
    max_lifetime: 60 * 10,
    connect_timeout: 8,
    fetch_types: false, // skips a type-lookup round trip on every new connection; we use no custom types
    connection: { application_name: "teamboard" }, // shows up in pg_stat_activity, so stuck sessions are easy to find
    onnotice: () => {},
  });
}

/** Lazily connects and creates tables on first use. Every DB access goes through this. */
export async function ready(): Promise<DB> {
  const url = databaseUrl();
  if (!url) throw new DatabaseUnavailable("DATABASE_URL is not set");
  if (!g.__pg) {
    g.__pg = connect(url);
    g.__db = drizzle(g.__pg, { schema });
  }
  if (!g.__dbReady) {
    const pg = g.__pg;
    g.__dbReady = (async () => {
      // One cheap query on cold start; the full DDL only when the schema is missing or outdated.
      const [row] = await pg`SELECT value FROM teamboard.meta WHERE key = 'schema'`.catch(() => [] as { value: string }[]);
      if (row?.value !== SCHEMA_VERSION) await pg.unsafe(DDL);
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
