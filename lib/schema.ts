import { pgSchema, serial, text, integer, doublePrecision } from "drizzle-orm/pg-core";

/** Own schema (not `public`) so Supabase's auto-generated Data API never exposes these tables. */
export const tb = pgSchema("teamboard");

export const users = tb.table("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"), // null for Google-only accounts
  googleSub: text("google_sub").unique(),
  role: text("role", { enum: ["admin", "member"] }).notNull().default("member"),
  title: text("title"),
  createdAt: text("created_at").notNull(),
});

export const projects = tb.table("projects", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  nextNumber: integer("next_number").notNull().default(1),
  createdAt: text("created_at").notNull(),
});

export const clients = tb.table("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: text("created_at").notNull(),
});

export const issues = tb.table("issues", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull().default("feature"),
  status: text("status").notNull().default("todo"),
  priority: text("priority").notNull().default("medium"),
  environment: text("environment").notNull().default("local"),
  assigneeId: integer("assignee_id"),
  reporterId: integer("reporter_id"),
  clientId: integer("client_id"),
  dueDate: text("due_date"),
  points: integer("points"),
  position: doublePrecision("position").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const comments = tb.table("comments", {
  id: serial("id").primaryKey(),
  issueId: integer("issue_id").notNull(),
  userId: integer("user_id"),
  body: text("body").notNull(),
  source: text("source").notNull().default("web"),
  createdAt: text("created_at").notNull(),
});

export const activity = tb.table("activity", {
  id: serial("id").primaryKey(),
  issueId: integer("issue_id"),
  userId: integer("user_id"),
  source: text("source").notNull().default("web"),
  action: text("action").notNull(),
  detail: text("detail"),
  createdAt: text("created_at").notNull(),
});

export const standups = tb.table("standups", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: text("date").notNull(),
  yesterday: text("yesterday").notNull().default(""),
  today: text("today").notNull().default(""),
  blockers: text("blockers").notNull().default(""),
  source: text("source").notNull().default("web"),
  meetingTitle: text("meeting_title"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type User = typeof users.$inferSelect;
export type Issue = typeof issues.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Client = typeof clients.$inferSelect;
