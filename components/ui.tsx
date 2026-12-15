import { Bug, CircleDot, FlaskConical, ListChecks, Sparkles, Wrench, CalendarClock } from "lucide-react";
import { ENVIRONMENTS, PRIORITIES, STATUSES, TYPES, label, todayISO } from "@/lib/constants";
import { customColors } from "@/lib/theme";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export { cx };

/* Avatars: theme.customColors (the light entries, which carry grey.800 text legibly) */
const AVATAR = customColors.filter((c) => !["#FF6C40", "#297373", "#44b4a7", "#9E86FF", "#2CD9C5"].includes(c));
function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}
export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export function Avatar({ name, size = 24, className }: { name?: string | null; size?: number; className?: string }) {
  if (!name)
    return (
      <span
        title="Unassigned"
        className={cx("inline-grid shrink-0 place-items-center rounded-full border border-dashed border-ink-4/70 text-ink-4", className)}
        style={{ width: size, height: size }}
      />
    );
  const bg = AVATAR[hash(name) % AVATAR.length];
  return (
    <span
      title={name}
      className={cx("inline-grid shrink-0 place-items-center rounded-full font-semibold text-[#0B0B0D]", className)}
      style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.4) }}
    >
      {initials(name)}
    </span>
  );
}

const STATUS_STYLE: Record<string, { dot: string; pill: string }> = {
  backlog: { dot: "border-ink-4 border-dashed", pill: "bg-hover text-ink-3" },
  todo: { dot: "border-ink-3", pill: "bg-selected text-ink-2" },
  in_progress: { dot: "border-signal bg-[conic-gradient(var(--color-signal)_0_50%,transparent_50%)]", pill: "bg-signal-tint text-signal-dark" },
  in_review: { dot: "border-violet bg-[conic-gradient(var(--color-violet)_0_75%,transparent_75%)]", pill: "bg-violet-soft text-violet-ink" },
  blocked: { dot: "border-bad bg-bad", pill: "bg-bad-soft text-bad-ink" },
  done: { dot: "border-ok bg-ok", pill: "bg-ok-soft text-ok-ink" },
};

export function StatusDot({ status, className }: { status: string; className?: string }) {
  return <span aria-hidden className={cx("inline-block size-3.5 shrink-0 rounded-full border-[1.5px]", STATUS_STYLE[status]?.dot, className)} />;
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={cx("inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium", STATUS_STYLE[status]?.pill)}>
      <StatusDot status={status} className="size-3" />
      {label(STATUSES, status)}
    </span>
  );
}

/** Priority as the P0–P3 tags engineers already use. Urgent/high stand out; medium/low stay quiet. */
const PRIO_TAG: Record<string, { tag: string; cls: string }> = {
  urgent: { tag: "P0", cls: "bg-bad-soft text-bad-light ring-1 ring-bad/40" },
  high: { tag: "P1", cls: "bg-orange-soft text-orange-light" },
  medium: { tag: "P2", cls: "bg-white/[0.05] text-ink-3" },
  low: { tag: "P3", cls: "bg-transparent text-ink-4 ring-1 ring-line" },
};
export function PriorityIcon({ priority, withLabel }: { priority: string; withLabel?: boolean }) {
  const p = PRIO_TAG[priority] ?? PRIO_TAG.medium;
  return (
    <span className="inline-flex items-center gap-1.5" title={`${label(PRIORITIES, priority)} priority`}>
      <span className={cx("inline-flex h-[18px] min-w-[24px] items-center justify-center rounded px-1 text-[11px] font-semibold tabular-nums", p.cls)}>{p.tag}</span>
      {withLabel ? <span className="text-ink-2">{label(PRIORITIES, priority)}</span> : <span className="sr-only">{label(PRIORITIES, priority)} priority</span>}
    </span>
  );
}

const TYPE_ICON = { feature: Sparkles, bug: Bug, task: ListChecks, improvement: Wrench, spike: FlaskConical } as const;
const TYPE_COLOR: Record<string, string> = {
  feature: "text-signal", bug: "text-bad", task: "text-info-dot", improvement: "text-ok", spike: "text-violet",
};
export function TypeIcon({ type, size = 15 }: { type: string; size?: number }) {
  const I = TYPE_ICON[type as keyof typeof TYPE_ICON] ?? CircleDot;
  return (
    <span title={label(TYPES, type)} className={cx("inline-flex", TYPE_COLOR[type])}>
      <I size={size} strokeWidth={1.75} aria-hidden />
      <span className="sr-only">{label(TYPES, type)}</span>
    </span>
  );
}

/* Local grey → Dev cyan (info) → Demo amber (warning.strong) → Prod green (success) */
const ENV_FILL: Record<string, string> = { local: "bg-ink-4", dev: "bg-info-dot", demo: "bg-amber", production: "bg-ok" };
const ENV_TEXT: Record<string, string> = { local: "text-ink-3", dev: "text-info", demo: "text-warn", production: "text-ok-ink" };

/** Signature element: the deploy rail. Local → Dev → Demo → Prod, filled up to where the work lives now. */
export function EnvRail({ env, compact }: { env: string; compact?: boolean }) {
  const idx = Math.max(0, ENVIRONMENTS.findIndex((e) => e.id === env));
  return (
    <span className="inline-flex items-center gap-1.5" title={`On ${label(ENVIRONMENTS, env)}`}>
      <span className="inline-flex items-center gap-[3px]" aria-hidden>
        {ENVIRONMENTS.map((e, i) => (
          <span
            key={e.id}
            className={cx(
              "h-1.5 rounded-full",
              compact ? "w-2.5" : "w-3.5",
              i <= idx ? ENV_FILL[env] : "bg-ink-4/25",
            )}
          />
        ))}
      </span>
      <span className={cx("type-body5", ENV_TEXT[env])}>{label(ENVIRONMENTS, env)}</span>
    </span>
  );
}

export function ClientChip({ name }: { name?: string | null }) {
  return name ? (
    <span title={`Client: ${name}`} className="inline-flex h-5 max-w-[11rem] items-center truncate rounded-md bg-accent-soft px-1.5 text-[11.5px] font-medium text-accent-ink">
      {name}
    </span>
  ) : (
    <span title="Not for a specific client" className="inline-flex h-5 items-center rounded-md bg-white/[0.05] px-1.5 text-[11.5px] font-medium text-ink-3">
      Generic
    </span>
  );
}

export function dueState(due: string | null | undefined, status?: string) {
  if (!due || status === "done") return "none" as const;
  const t = todayISO();
  if (due < t) return "overdue" as const;
  const diff = (Date.parse(due) - Date.parse(t)) / 86400000;
  return diff <= 2 ? ("soon" as const) : ("later" as const);
}

export function formatDue(due: string) {
  const t = todayISO();
  const diff = Math.round((Date.parse(due) - Date.parse(t)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  const d = new Date(due + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function DueDate({ due, status }: { due?: string | null; status?: string }) {
  if (!due) return null;
  const s = dueState(due, status);
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 type-body5 tabular-nums",
        s === "overdue" ? "text-bad" : s === "soon" ? "text-amber" : "text-ink-3",
      )}
      title={`Deadline ${due}`}
    >
      <CalendarClock size={13} strokeWidth={2} aria-hidden />
      {formatDue(due)}
    </span>
  );
}

export function SourceBadge({ source }: { source: string }) {
  if (source === "standup" || source === "mixed")
    return (
      <span className="inline-flex h-5 items-center gap-1 rounded-md bg-ai-soft px-1.5 type-body4 text-ai" title="Captured from the standup meeting by Claude">
        <Sparkles size={11} strokeWidth={2.25} aria-hidden /> {source === "mixed" ? "Standup + edited" : "From standup"}
      </span>
    );
  if (source === "api") return <span className="inline-flex h-5 items-center rounded bg-info-soft px-1.5 type-body4 text-info">API</span>;
  return null;
}

export function timeAgo(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-line px-6 py-12 text-center">
      <p className="font-semibold text-ink-2">{title}</p>
      {children && <div className="mt-1 max-w-sm type-body3 text-ink-3">{children}</div>}
    </div>
  );
}

/** Plain-English version of an activity entry ("status In review → Done" → "moved to Done"). */
export function describeChange(action: string, detail: string | null) {
  if (action === "created") return "created this task";
  if (!detail) return action;
  const arrow = detail.match(/^(\w+) .* → (.+)$/);
  if (arrow) {
    const [, field, to] = arrow;
    if (field === "status") return `moved to ${to}`;
    if (field === "environment") return `deployed to ${to}`;
    if (field === "priority") return `set priority to ${to}`;
    if (field === "type") return `changed type to ${to}`;
  }
  const simple = detail.match(/^(client|deadline|points) → (.+)$/);
  if (simple) {
    const [, field, to] = simple;
    if (field === "deadline") return `set the deadline to ${/^\d{4}-\d{2}-\d{2}$/.test(to) ? formatDue(to) : to}`;
    if (field === "client") return to === "Generic" ? "marked as generic" : `set the client to ${to}`;
    return `set points to ${to}`;
  }
  if (detail === "deadline cleared") return "removed the deadline";
  if (detail === "client → Generic") return "marked as generic";
  return detail; // "assigned to Rahul", "unassigned", "renamed to “…”", "edited the description"
}
