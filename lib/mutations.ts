import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { now, ready } from "./db";
import { activity, comments, issues, projects, standups } from "./schema";
import { ENVIRONMENTS, PRIORITIES, STATUSES, TYPES, label } from "./constants";

export type Source = "web" | "standup" | "api";

export type IssueInput = {
  projectId: number;
  title: string;
  description?: string;
  type?: string;
  status?: string;
  priority?: string;
  environment?: string;
  assigneeId?: number | null;
  clientId?: number | null;
  dueDate?: string | null;
  points?: number | null;
};

export async function logActivity(a: { issueId?: number | null; userId?: number | null; source?: Source; action: string; detail?: string }) {
  const db = await ready();
  await db.insert(activity).values({
    issueId: a.issueId ?? null,
    userId: a.userId ?? null,
    source: a.source ?? "web",
    action: a.action,
    detail: a.detail ?? null,
    createdAt: now(),
  });
}

export async function createIssue(input: IssueInput, actorId: number | null, source: Source = "web") {
  const db = await ready();
  const [proj] = await db
    .update(projects)
    .set({ nextNumber: sql`${projects.nextNumber} + 1` })
    .where(eq(projects.id, input.projectId))
    .returning();
  if (!proj) throw new Error("Project not found");
  const ts = now();
  const [created] = await db
    .insert(issues)
    .values({
      projectId: proj.id,
      number: proj.nextNumber - 1,
      title: input.title.trim(),
      description: input.description ?? "",
      type: input.type ?? "feature",
      status: input.status ?? "todo",
      priority: input.priority ?? "medium",
      environment: input.environment ?? "local",
      assigneeId: input.assigneeId ?? null,
      reporterId: actorId,
      clientId: input.clientId ?? null,
      dueDate: input.dueDate || null,
      points: input.points ?? null,
      position: Date.now(),
      createdAt: ts,
      updatedAt: ts,
    })
    .returning();
  await logActivity({ issueId: created.id, userId: actorId, source, action: "created" });
  return { ...created, key: `${proj.key}-${created.number}` };
}

const FIELD_LABELS: Record<string, (v: unknown) => string> = {
  status: (v) => label(STATUSES, v as string),
  environment: (v) => label(ENVIRONMENTS, v as string),
  priority: (v) => label(PRIORITIES, v as string),
  type: (v) => label(TYPES, v as string),
};

export async function updateIssue(
  issueId: number,
  patch: Partial<Omit<IssueInput, "projectId">> & { position?: number },
  actorId: number | null,
  source: Source = "web",
  names?: { assignee?: Record<number, string>; client?: Record<number, string> },
) {
  const db = await ready();
  const [before] = await db.select().from(issues).where(eq(issues.id, issueId));
  if (!before) throw new Error("Issue not found");
  const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
  if (!Object.keys(clean).length) return before;
  const [after] = await db.update(issues).set({ ...clean, updatedAt: now() }).where(eq(issues.id, issueId)).returning();

  for (const [k, v] of Object.entries(clean)) {
    const prev = (before as Record<string, unknown>)[k];
    if (k === "position" || prev === v) continue;
    let detail: string;
    if (k === "assigneeId") detail = v ? `assigned to ${names?.assignee?.[v as number] ?? "someone"}` : "unassigned";
    else if (k === "clientId") detail = v ? `client → ${names?.client?.[v as number] ?? "client"}` : "client → Generic";
    else if (k === "dueDate") detail = v ? `deadline → ${v}` : "deadline cleared";
    else if (k === "description") detail = "edited the description";
    else if (k === "title") detail = `renamed to “${v}”`;
    else if (FIELD_LABELS[k]) detail = `${k} ${FIELD_LABELS[k](prev)} → ${FIELD_LABELS[k](v)}`;
    else detail = `${k} → ${v ?? "none"}`;
    await logActivity({ issueId, userId: actorId, source, action: "updated", detail });
  }
  return after;
}

export async function addComment(issueId: number, body: string, userId: number | null, source: Source = "web") {
  const db = await ready();
  await db.insert(comments).values({ issueId, userId, body: body.trim(), source, createdAt: now() });
  await db.update(issues).set({ updatedAt: now() }).where(eq(issues.id, issueId));
}

export async function upsertStandup(s: {
  userId: number;
  date: string;
  yesterday: string;
  today: string;
  blockers: string;
  source: Source;
  meetingTitle?: string | null;
}) {
  const db = await ready();
  const ts = now();
  const [existing] = await db.select().from(standups).where(and(eq(standups.userId, s.userId), eq(standups.date, s.date)));
  if (existing) {
    // A meeting import never wipes text a person typed — it fills gaps and appends.
    const merge = (a: string, b: string) => (!a ? b : !b || a.includes(b) ? a : `${a}\n${b}`);
    const values =
      s.source === "web"
        ? { yesterday: s.yesterday, today: s.today, blockers: s.blockers, source: existing.source === "web" ? "web" : "mixed" }
        : {
            yesterday: merge(existing.yesterday, s.yesterday),
            today: merge(existing.today, s.today),
            blockers: merge(existing.blockers, s.blockers),
            source: existing.source === s.source ? s.source : "mixed",
            meetingTitle: s.meetingTitle ?? existing.meetingTitle,
          };
    await db.update(standups).set({ ...values, updatedAt: ts }).where(eq(standups.id, existing.id));
  } else {
    await db.insert(standups).values({ ...s, meetingTitle: s.meetingTitle ?? null, createdAt: ts, updatedAt: ts });
  }
}
