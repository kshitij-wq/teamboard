export const STATUSES = [
  { id: "backlog", label: "Backlog" },
  { id: "todo", label: "To do" },
  { id: "in_progress", label: "In progress" },
  { id: "in_review", label: "In review" },
  { id: "blocked", label: "Blocked" },
  { id: "done", label: "Done" },
] as const;

export const ENVIRONMENTS = [
  { id: "local", label: "Local" },
  { id: "dev", label: "Dev" },
  { id: "demo", label: "Demo" },
  { id: "production", label: "Live" },
] as const;

export const PRIORITIES = [
  { id: "urgent", label: "P0 · Urgent" },
  { id: "high", label: "P1 · High" },
  { id: "medium", label: "P2 · Medium" },
  { id: "low", label: "P3 · Low" },
] as const;

export const TYPES = [
  { id: "feature", label: "Feature" },
  { id: "bug", label: "Bug" },
  { id: "task", label: "Task" },
  { id: "improvement", label: "Improvement" },
  { id: "spike", label: "Spike" },
] as const;

export type StatusId = (typeof STATUSES)[number]["id"];
export type EnvId = (typeof ENVIRONMENTS)[number]["id"];

export const statusIds = STATUSES.map((s) => s.id) as string[];
export const envIds = ENVIRONMENTS.map((e) => e.id) as string[];
export const priorityIds = PRIORITIES.map((p) => p.id) as string[];
export const typeIds = TYPES.map((t) => t.id) as string[];

export const label = (list: readonly { id: string; label: string }[], id: string | null | undefined) =>
  list.find((x) => x.id === id)?.label ?? id ?? "";

export function todayISO(d = new Date()) {
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}
