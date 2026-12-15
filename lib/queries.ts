import "server-only";
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { ready } from "./db";
import { activity, clients, comments, issues, projects, standups, users } from "./schema";

const assignee = alias(users, "assignee");
const reporter = alias(users, "reporter");

export type IssueFilters = {
  project?: string;
  assignee?: string; // user id | "me" | "none"
  client?: string; // client id | "generic"
  env?: string;
  status?: string;
  type?: string;
  priority?: string;
  q?: string;
  includeDone?: boolean;
};

export type IssueRow = Awaited<ReturnType<typeof listIssues>>[number];

export async function listIssues(f: IssueFilters = {}, meId?: number) {
  const db = await ready();
  const where: SQL[] = [];
  if (f.project) where.push(eq(projects.key, f.project));
  if (f.assignee === "me" && meId) where.push(eq(issues.assigneeId, meId));
  else if (f.assignee === "none") where.push(isNull(issues.assigneeId));
  else if (f.assignee) where.push(eq(issues.assigneeId, Number(f.assignee)));
  if (f.client === "generic") where.push(isNull(issues.clientId));
  else if (f.client) where.push(eq(issues.clientId, Number(f.client)));
  if (f.env) where.push(eq(issues.environment, f.env));
  if (f.status) where.push(eq(issues.status, f.status));
  if (f.type) where.push(eq(issues.type, f.type));
  if (f.priority) where.push(eq(issues.priority, f.priority));
  if (f.q) {
    const q = `%${f.q}%`;
    const m = f.q.match(/^([A-Za-z]+)-(\d+)$/);
    where.push(
      or(
        ilike(issues.title, q),
        ilike(issues.description, q),
        m ? and(eq(projects.key, m[1].toUpperCase()), eq(issues.number, Number(m[2]))) : undefined,
      )!,
    );
  }
  return db
    .select({
      id: issues.id,
      key: sql<string>`${projects.key} || '-' || ${issues.number}`,
      projectKey: projects.key,
      title: issues.title,
      type: issues.type,
      status: issues.status,
      priority: issues.priority,
      environment: issues.environment,
      dueDate: issues.dueDate,
      points: issues.points,
      position: issues.position,
      updatedAt: issues.updatedAt,
      assigneeId: issues.assigneeId,
      assigneeName: assignee.name,
      clientId: issues.clientId,
      clientName: clients.name,
    })
    .from(issues)
    .innerJoin(projects, eq(projects.id, issues.projectId))
    .leftJoin(assignee, eq(assignee.id, issues.assigneeId))
    .leftJoin(clients, eq(clients.id, issues.clientId))
    .where(where.length ? and(...where) : undefined)
    .orderBy(asc(issues.position), desc(issues.updatedAt));
}

export async function getIssueByKey(key: string) {
  const m = key.match(/^([A-Za-z]+)-(\d+)$/);
  if (!m) return null;
  const db = await ready();
  const [row] = await db
    .select({
      issue: issues,
      projectKey: projects.key,
      projectName: projects.name,
      assigneeName: assignee.name,
      reporterName: reporter.name,
      clientName: clients.name,
    })
    .from(issues)
    .innerJoin(projects, eq(projects.id, issues.projectId))
    .leftJoin(assignee, eq(assignee.id, issues.assigneeId))
    .leftJoin(reporter, eq(reporter.id, issues.reporterId))
    .leftJoin(clients, eq(clients.id, issues.clientId))
    .where(and(eq(projects.key, m[1].toUpperCase()), eq(issues.number, Number(m[2]))));
  return row ? { ...row, key: `${row.projectKey}-${row.issue.number}` } : null;
}

export async function getIssueTimeline(issueId: number) {
  const db = await ready();
  const [c, a] = await Promise.all([
    db
      .select({ id: comments.id, body: comments.body, source: comments.source, createdAt: comments.createdAt, userName: users.name })
      .from(comments)
      .leftJoin(users, eq(users.id, comments.userId))
      .where(eq(comments.issueId, issueId)),
    db
      .select({ id: activity.id, action: activity.action, detail: activity.detail, source: activity.source, createdAt: activity.createdAt, userName: users.name })
      .from(activity)
      .leftJoin(users, eq(users.id, activity.userId))
      .where(eq(activity.issueId, issueId)),
  ]);
  return [
    ...c.map((x) => ({ kind: "comment" as const, ...x })),
    ...a.map((x) => ({ kind: "activity" as const, ...x })),
  ].sort((x, y) => x.createdAt.localeCompare(y.createdAt));
}

export async function recentActivity(limit = 20) {
  const db = await ready();
  return db
    .select({
      id: activity.id,
      action: activity.action,
      detail: activity.detail,
      source: activity.source,
      createdAt: activity.createdAt,
      userName: users.name,
      issueKey: sql<string | null>`${projects.key} || '-' || ${issues.number}`,
      issueTitle: issues.title,
    })
    .from(activity)
    .leftJoin(users, eq(users.id, activity.userId))
    .leftJoin(issues, eq(issues.id, activity.issueId))
    .leftJoin(projects, eq(projects.id, issues.projectId))
    .orderBy(desc(activity.createdAt))
    .limit(limit);
}

export async function lookups() {
  const db = await ready();
  const [u, p, c] = await Promise.all([
    db.select({ id: users.id, name: users.name, email: users.email, role: users.role, title: users.title }).from(users).orderBy(asc(users.name)),
    db.select().from(projects).orderBy(asc(projects.key)),
    db.select().from(clients).orderBy(asc(clients.name)),
  ]);
  return { users: u, projects: p, clients: c };
}
export type Lookups = Awaited<ReturnType<typeof lookups>>;

export async function standupsFor(date: string) {
  const db = await ready();
  return db
    .select({ s: standups, userName: users.name, userTitle: users.title })
    .from(standups)
    .innerJoin(users, eq(users.id, standups.userId))
    .where(eq(standups.date, date));
}

export async function issuesForUsers(userIds: number[]) {
  if (!userIds.length) return [];
  return (await listIssues({})).filter(
    (i) => i.assigneeId && userIds.includes(i.assigneeId) && i.status !== "done" && i.status !== "backlog",
  );
}

export { inArray };

/** Dates (YYYY-MM-DD) this person posted a standup, newest first — for the streak counter. */
export async function standupDates(userId: number, limit = 60) {
  const db = await ready();
  const rows = await db.select({ date: standups.date }).from(standups).where(eq(standups.userId, userId)).orderBy(desc(standups.date)).limit(limit);
  return rows.map((r) => r.date);
}
