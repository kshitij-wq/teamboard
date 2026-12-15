import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "member"] }).notNull().default("member"),
  title: text("title"),
  createdAt: text("created_at").notNull(),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  nextNumber: integer("next_number").notNull().default(1),
  createdAt: text("created_at").notNull(),
});

export const clients = sqliteTable("clients", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  createdAt: text("created_at").notNull(),
});

export const issues = sqliteTable("issues", {
  id: integer("id").primaryKey({ autoIncrement: true }),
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
  position: real("position").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const comments = sqliteTable("comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  issueId: integer("issue_id").notNull(),
  userId: integer("user_id"),
  body: text("body").notNull(),
  source: text("source").notNull().default("web"),
  createdAt: text("created_at").notNull(),
});

export const activity = sqliteTable("activity", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  issueId: integer("issue_id"),
  userId: integer("user_id"),
  source: text("source").notNull().default("web"),
  action: text("action").notNull(),
  detail: text("detail"),
  createdAt: text("created_at").notNull(),
});

export const standups = sqliteTable("standups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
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
