import { createClient, type Client as LibsqlClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export const DDL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', title TEXT, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, name TEXT NOT NULL, description TEXT,
  next_number INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS issues (
  id INTEGER PRIMARY KEY AUTOINCREMENT, project_id INTEGER NOT NULL, number INTEGER NOT NULL,
  title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT 'feature',
  status TEXT NOT NULL DEFAULT 'todo', priority TEXT NOT NULL DEFAULT 'medium',
  environment TEXT NOT NULL DEFAULT 'local', assignee_id INTEGER, reporter_id INTEGER, client_id INTEGER,
  due_date TEXT, points INTEGER, position REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE(project_id, number));
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT, issue_id INTEGER NOT NULL, user_id INTEGER, body TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'web', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT, issue_id INTEGER, user_id INTEGER, source TEXT NOT NULL DEFAULT 'web',
  action TEXT NOT NULL, detail TEXT, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS standups (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, date TEXT NOT NULL,
  yesterday TEXT NOT NULL DEFAULT '', today TEXT NOT NULL DEFAULT '', blockers TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'web', meeting_title TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  UNIQUE(user_id, date));
CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_assignee ON issues(assignee_id);
CREATE INDEX IF NOT EXISTS idx_activity_issue ON activity(issue_id);
`;

const g = globalThis as unknown as { __libsql?: LibsqlClient; __dbReady?: Promise<void> };

function client() {
  if (!g.__libsql) {
    g.__libsql = createClient({
      url: process.env.DATABASE_URL || "file:teamboard.db",
      authToken: process.env.DATABASE_AUTH_TOKEN,
    });
  }
  return g.__libsql;
}

export const db = drizzle(client(), { schema });

export async function ready() {
  if (!g.__dbReady) g.__dbReady = client().executeMultiple(DDL);
  await g.__dbReady;
  return db;
}

export const now = () => new Date().toISOString();
