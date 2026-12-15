"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { endSession, requireUser, startSession } from "@/lib/auth";
import { envIds, priorityIds, statusIds, todayISO, typeIds } from "@/lib/constants";
import { now, ready } from "@/lib/db";
import { configProblems } from "@/lib/config";
import { addComment, createIssue, updateIssue, upsertStandup } from "@/lib/mutations";
import { lookups } from "@/lib/queries";
import { clients, projects, users } from "@/lib/schema";
import { aiConfigured, applyStandup, extractStandup, StandupPayload, type ApplyResult } from "@/lib/standup";

/** `values` echoes what was typed (never passwords) so a failed submit doesn't wipe the form. */
export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | undefined;

/* ---------- auth ---------- */

const SETUP_ERROR = "Teamboard isn’t fully set up yet. Reload the page to see what’s missing.";

/** Fail with a clear message instead of an endless spinner if the database stalls. */
async function withTimeout<T>(work: Promise<T>, ms = 15000): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => { t = setTimeout(() => reject(new Error("timeout")), ms); });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(t);
  }
}

function dbErrorMessage(e: unknown) {
  if (e instanceof Error && e.message === "timeout")
    return "The database took too long to answer. Please try again in a moment.";
  return "Couldn’t reach the database. Please try again; if it keeps happening, reload the page to see what’s wrong.";
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  if (configProblems().length) return { error: SETUP_ERROR, values: { email: String(fd.get("email") ?? "") } };
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const values = { email };
  if (!email || !password) return { error: "Enter your email and password.", values };
  let userId: number;
  const t0 = Date.now();
  const lap = (step: string) => console.log(`[login] ${step} +${Date.now() - t0}ms`);
  try {
    const result = await withTimeout((async () => {
      const db = await ready();
      lap("db ready");
      const [u] = await db.select({ id: users.id, passwordHash: users.passwordHash }).from(users).where(eq(users.email, email));
      if (u && !u.passwordHash) return { error: "This account was created with Google sign-in and has no password yet." };
      if (!u || !u.passwordHash || !(await bcrypt.compare(password, u.passwordHash))) return { error: "That email and password don’t match." };
      return { id: u.id };
    })());
    if ("error" in result) { lap(`rejected: ${result.error}`); return { error: result.error, values }; }
    userId = result.id;
    await startSession(userId);
    lap("session cookie set; rendering home page");
  } catch (e) {
    console.error("login failed", e);
    return { error: dbErrorMessage(e), values };
  }
  redirect("/"); // outside try: redirect() works by throwing
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const values = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), title: String(fd.get("title") ?? "") };
  if (configProblems().length) return { error: SETUP_ERROR, values };
  const parsed = z
    .object({ name: z.string().trim().min(2), email: z.email(), password: z.string().min(8), title: z.string().trim().optional() })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Enter your name, a valid email and a password of 8+ characters.", values };
  const { name, password, title } = parsed.data;
  const email = parsed.data.email.toLowerCase();
  const domain = process.env.ALLOWED_EMAIL_DOMAIN?.toLowerCase();
  try {
    // Hash while the database round trips are in flight.
    const t0 = Date.now();
    const lap = (step: string) => console.log(`[register] ${step} +${Date.now() - t0}ms`);
    const hashing = bcrypt.hash(password, 10).then((h) => (lap("password hashed"), h));
    const result = await withTimeout((async () => {
      const db = await ready();
      lap("db ready");
      const [stats] = await db
        .select({ n: sql<number>`count(*)::int`, taken: sql<boolean>`bool_or(${users.email} = ${email})` })
        .from(users);
      const n = stats?.n ?? 0;
      lap("checked existing users");
      if (stats?.taken) return { error: "There’s already an account for that email. Sign in instead." };
      if (n > 0 && !(domain && email.endsWith(`@${domain}`)))
        return { error: domain ? `Sign-up is limited to @${domain} emails. Ask an admin to add you.` : "Sign-up is closed. Ask an admin to add you from Settings." };
      const [u] = await db
        .insert(users)
        .values({ name, email, title: title || null, passwordHash: await hashing, role: n === 0 ? "admin" : "member", createdAt: now() })
        .returning({ id: users.id });
      lap("user inserted");
      if (n === 0)
        await db.insert(projects).values({ key: "CMP", name: "CompUp", description: "Default project", createdAt: now() }).onConflictDoNothing();
      return { id: u.id };
    })());
    if ("error" in result) return { error: result.error, values };
    await startSession(result.id);
    lap(`done (vercel region ${process.env.VERCEL_REGION ?? "local"})`);
  } catch (e) {
    console.error("register failed", e);
    return { error: dbErrorMessage(e), values };
  }
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

/* ---------- issues ---------- */

const optInt = z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().nullable());
const optDate = z.preprocess((v) => (v === "" || v == null ? null : v), z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable());

const IssueForm = z.object({
  projectId: z.coerce.number().int(),
  title: z.string().trim().min(1, "Give it a title"),
  description: z.string().default(""),
  type: z.enum(typeIds as [string, ...string[]]),
  status: z.enum(statusIds as [string, ...string[]]),
  priority: z.enum(priorityIds as [string, ...string[]]),
  environment: z.enum(envIds as [string, ...string[]]),
  assigneeId: optInt,
  clientId: optInt,
  dueDate: optDate,
  points: optInt,
});

export async function createIssueAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser();
  const parsed = IssueForm.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form" };
  const created = await createIssue(parsed.data, me.id);
  revalidatePath("/", "layout");
  redirect(`/issues/${created.key}`);
}

const Patch = IssueForm.omit({ projectId: true }).partial();

export async function patchIssue(issueId: number, patch: Record<string, unknown>) {
  const me = await requireUser();
  const parsed = Patch.safeParse(patch);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid change" };
  const l = await lookups();
  await updateIssue(issueId, parsed.data, me.id, "web", {
    assignee: Object.fromEntries(l.users.map((u) => [u.id, u.name])),
    client: Object.fromEntries(l.clients.map((c) => [c.id, c.name])),
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Quick capture (⌘K / C): fields already parsed from one line of shorthand on the client. */
const Quick = z.object({
  title: z.string().trim().min(1, "Type what needs doing"),
  description: z.string().optional(),
  type: z.enum(typeIds as [string, ...string[]]).optional(),
  status: z.enum(statusIds as [string, ...string[]]).optional(),
  priority: z.enum(priorityIds as [string, ...string[]]).optional(),
  environment: z.enum(envIds as [string, ...string[]]).optional(),
  assigneeId: z.number().int().nullable().optional(),
  clientId: z.number().int().nullable().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  points: z.number().int().min(0).max(100).nullable().optional(),
  projectId: z.number().int().optional(),
});

export async function quickCreate(input: unknown): Promise<{ key?: string; error?: string }> {
  const me = await requireUser();
  const parsed = Quick.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Couldn’t read that" };
  const f = parsed.data;
  const { projects } = await lookups();
  const projectId = f.projectId ?? projects[0]?.id;
  if (!projectId) return { error: "Create a project in Settings first" };
  const created = await createIssue(
    { ...f, projectId, assigneeId: f.assigneeId === undefined ? me.id : f.assigneeId, clientId: f.clientId ?? null },
    me.id,
  );
  revalidatePath("/", "layout");
  return { key: created.key };
}

export async function moveIssue(issueId: number, status: string, position: number) {
  const me = await requireUser();
  if (!statusIds.includes(status)) return { error: "Unknown status" };
  await updateIssue(issueId, { status, position }, me.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function addCommentAction(issueId: number, body: string) {
  const me = await requireUser();
  if (!body.trim()) return { error: "Write something first" };
  await addComment(issueId, body, me.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ---------- standup ---------- */

export async function saveStandup(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser();
  const date = String(fd.get("date") || todayISO());
  await upsertStandup({
    userId: me.id,
    date,
    yesterday: String(fd.get("yesterday") ?? "").trim(),
    today: String(fd.get("today") ?? "").trim(),
    blockers: String(fd.get("blockers") ?? "").trim(),
    source: "web",
  });
  revalidatePath("/standup");
  revalidatePath("/");
  return { ok: "Saved" };
}

export async function extractStandupAction(transcript: string, date: string, title: string) {
  await requireUser();
  if (!aiConfigured()) return { error: "Add ANTHROPIC_API_KEY to the server environment to enable transcript import." } as const;
  if (transcript.trim().length < 20) return { error: "Paste the meeting transcript or notes first." } as const;
  try {
    return { payload: await extractStandup(transcript, date, title || null) } as const;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn’t read the transcript." } as const;
  }
}

export async function applyStandupAction(payload: unknown, date: string): Promise<{ error?: string; result?: ApplyResult }> {
  const me = await requireUser();
  const parsed = StandupPayload.safeParse(payload);
  if (!parsed.success) return { error: "The reviewed updates were malformed." };
  const result = await applyStandup(parsed.data, date, { actorId: me.id, source: "standup" });
  revalidatePath("/", "layout");
  return { result };
}

/* ---------- settings ---------- */

export async function createProject(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const key = String(fd.get("key") ?? "").trim().toUpperCase();
  const name = String(fd.get("name") ?? "").trim();
  if (!/^[A-Z]{2,6}$/.test(key)) return { error: "Key must be 2–6 letters, e.g. PAY" };
  if (!name) return { error: "Name the project" };
  const db = await ready();
  try {
    await db.insert(projects).values({ key, name, description: String(fd.get("description") ?? "") || null, createdAt: now() });
  } catch {
    return { error: `${key} already exists` };
  }
  revalidatePath("/", "layout");
  return { ok: `Created ${key}` };
}

export async function createClient(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const name = String(fd.get("name") ?? "").trim();
  if (!name) return { error: "Enter a client name" };
  const db = await ready();
  try {
    await db.insert(clients).values({ name, createdAt: now() });
  } catch {
    return { error: `${name} already exists` };
  }
  revalidatePath("/", "layout");
  return { ok: `Added ${name}` };
}

export async function addMember(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser();
  if (me.role !== "admin") return { error: "Only admins can add teammates." };
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !email.includes("@") || password.length < 8) return { error: "Name, email and an 8+ character temporary password are required." };
  const db = await ready();
  try {
    await db.insert(users).values({
      name,
      email,
      title: String(fd.get("title") ?? "") || null,
      role: fd.get("role") === "admin" ? "admin" : "member",
      passwordHash: await bcrypt.hash(password, 10),
      createdAt: now(),
    });
  } catch {
    return { error: "That email is already on the team." };
  }
  revalidatePath("/", "layout");
  return { ok: `Added ${name}. Share the temporary password with them.` };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  // Google-only accounts have no password yet and can set one without the current-password check.
  if (me.passwordHash && !(await bcrypt.compare(current, me.passwordHash))) return { error: "Current password is wrong." };
  if (next.length < 8) return { error: "New password needs 8+ characters." };
  const db = await ready();
  await db.update(users).set({ passwordHash: await bcrypt.hash(next, 10) }).where(eq(users.id, me.id));
  return { ok: "Password updated" };
}
