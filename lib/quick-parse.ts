/**
 * Quick capture: one line of dev shorthand → ticket fields. Shared by the client (live chips) and server.
 *
 *   fix(api): okta callback @rahul #globex ~dev !high >doing due:fri 3pt /CMP
 *
 *   type     feat: fix: bug: task: chore: spike: refactor: perf:   (conventional-commit prefix)
 *   @name    assignee (first name or email prefix, @me)
 *   #client  client (#generic for none)
 *   ~env     ~local ~dev ~demo ~prod
 *   !prio    !p0 !p1 !p2 !p3  or  !urgent !high !med !low  (or !!! / !!)
 *   >status  >backlog >todo >doing >review >blocked >done
 *   due:     due:today due:tmr due:fri due:+3d due:2026-12-24
 *   3pt      story points (or pts:3)
 *   /KEY     project
 *   -- text  everything after " -- " becomes the description
 */
export type QuickLookups = {
  users: { id: number; name: string; email: string }[];
  clients: { id: number; name: string }[];
  projects: { id: number; key: string; name: string }[];
  meId: number;
};

export type Chip = { kind: "type" | "assignee" | "client" | "env" | "priority" | "status" | "due" | "points" | "project"; label: string; ok: boolean };

export type Parsed = {
  title: string;
  description?: string;
  type?: string;
  assigneeId?: number | null;
  clientId?: number | null; // null = generic, undefined = not given
  environment?: string;
  priority?: string;
  status?: string;
  dueDate?: string | null;
  points?: number | null;
  projectId?: number;
  chips: Chip[];
};

const TYPE: Record<string, string> = {
  feat: "feature", feature: "feature", fix: "bug", bug: "bug", hotfix: "bug", task: "task", chore: "task", docs: "task",
  spike: "spike", research: "spike", refactor: "improvement", perf: "improvement", improve: "improvement", style: "improvement",
};
const ENV: Record<string, string> = { local: "local", dev: "dev", development: "dev", demo: "demo", staging: "demo", prod: "production", production: "production" };
const PRIO: Record<string, string> = { urgent: "urgent", p0: "urgent", "!!": "urgent", high: "high", p1: "high", "!": "high", med: "medium", medium: "medium", p2: "medium", low: "low", p3: "low" };
const STATUS: Record<string, string> = {
  backlog: "backlog", todo: "todo", doing: "in_progress", wip: "in_progress", progress: "in_progress", inprogress: "in_progress",
  review: "in_review", pr: "in_review", blocked: "blocked", done: "done", shipped: "done",
};
const ENV_LABEL: Record<string, string> = { local: "Local", dev: "Dev", demo: "Demo", production: "Prod" };
const STATUS_LABEL: Record<string, string> = { backlog: "Backlog", todo: "To do", in_progress: "In progress", in_review: "In review", blocked: "Blocked", done: "Done" };
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function parseDue(raw: string, now = new Date()): string | null {
  const v = raw.toLowerCase();
  const d = new Date(now);
  if (v === "today" || v === "eod") return iso(d);
  if (v === "tmr" || v === "tomorrow") { d.setDate(d.getDate() + 1); return iso(d); }
  if (v === "eow") { d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); return iso(d); }
  const rel = v.match(/^\+(\d+)([dw])$/);
  if (rel) { d.setDate(d.getDate() + Number(rel[1]) * (rel[2] === "w" ? 7 : 1)); return iso(d); }
  const day = DAYS.findIndex((x) => v.startsWith(x));
  if (day >= 0 && v.length <= 9) { d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7 || 7)); return iso(d); }
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const dm = v.match(/^(\d{1,2})[/.](\d{1,2})$/); // 24/12 (day/month)
  if (dm) { const x = new Date(d.getFullYear(), Number(dm[2]) - 1, Number(dm[1])); if (x < now) x.setFullYear(x.getFullYear() + 1); return iso(x); }
  return null;
}

export function parseQuick(input: string, l: QuickLookups): Parsed {
  const out: Parsed = { title: "", chips: [] };
  let text = input.trim();
  const dash = text.indexOf(" -- ");
  if (dash >= 0) { out.description = text.slice(dash + 4).trim(); text = text.slice(0, dash); }

  const conv = text.match(/^([a-z]+)(\([^)]*\))?!?:\s*/i);
  if (conv && TYPE[conv[1].toLowerCase()]) {
    out.type = TYPE[conv[1].toLowerCase()];
    out.chips.push({ kind: "type", label: ({ feature: "Feature", bug: "Bug", task: "Task", spike: "Research", improvement: "Improvement" } as Record<string, string>)[out.type], ok: true });
    text = text.slice(conv[0].length);
  }

  const words: string[] = [];
  for (const tok of text.split(/\s+/).filter(Boolean)) {
    const lower = tok.toLowerCase();
    if (tok.startsWith("@") && tok.length > 1) {
      const q = lower.slice(1);
      const u = q === "me" ? l.users.find((x) => x.id === l.meId)
        : l.users.find((x) => x.name.toLowerCase().split(/\s+/)[0] === q) ??
          l.users.find((x) => x.email.toLowerCase().split("@")[0].startsWith(q) || x.name.toLowerCase().startsWith(q));
      out.assigneeId = u?.id ?? out.assigneeId;
      out.chips.push({ kind: "assignee", label: u ? u.name.split(" ")[0] : tok, ok: !!u });
    } else if (tok.startsWith("#") && tok.length > 1) {
      const q = slug(tok.slice(1));
      if (q === "generic" || q === "internal") { out.clientId = null; out.chips.push({ kind: "client", label: "Generic", ok: true }); continue; }
      const c = l.clients.find((x) => slug(x.name) === q) ?? l.clients.find((x) => slug(x.name).startsWith(q));
      if (c) out.clientId = c.id;
      out.chips.push({ kind: "client", label: c ? c.name : tok, ok: !!c });
    } else if (tok.startsWith("~") && ENV[lower.slice(1)]) {
      out.environment = ENV[lower.slice(1)];
      out.chips.push({ kind: "env", label: ENV_LABEL[out.environment], ok: true });
    } else if (/^!{1,3}$/.test(tok) || (tok.startsWith("!") && PRIO[lower.slice(1)])) {
      out.priority = tok === "!!!" ? "urgent" : tok === "!!" ? "high" : tok === "!" ? "high" : PRIO[lower.slice(1)];
      out.chips.push({ kind: "priority", label: ({ urgent: "P0 · Urgent", high: "P1 · High", medium: "P2 · Medium", low: "P3 · Low" } as Record<string, string>)[out.priority!], ok: true });
    } else if (tok.startsWith(">") && STATUS[lower.slice(1)]) {
      out.status = STATUS[lower.slice(1)];
      out.chips.push({ kind: "status", label: STATUS_LABEL[out.status], ok: true });
    } else if (lower.startsWith("due:")) {
      const d = parseDue(tok.slice(4));
      if (d) out.dueDate = d;
      out.chips.push({ kind: "due", label: d ? new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : tok, ok: !!d });
    } else if (/^(\d{1,3})pts?$/i.test(tok) || /^pts?:\d{1,3}$/i.test(tok)) {
      out.points = Number(tok.match(/\d+/)![0]);
      out.chips.push({ kind: "points", label: `${out.points}`, ok: true });
    } else if (/^\/[A-Za-z]{2,6}$/.test(tok)) {
      const p = l.projects.find((x) => x.key === tok.slice(1).toUpperCase());
      if (p) out.projectId = p.id;
      out.chips.push({ kind: "project", label: p ? p.key : tok, ok: !!p });
    } else {
      words.push(tok);
    }
  }
  out.title = words.join(" ").trim();
  if (out.title) out.title = out.title[0].toUpperCase() + out.title.slice(1);
  return out;
}
