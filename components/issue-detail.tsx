"use client";
import { useState, useTransition } from "react";
import { addCommentAction, patchIssue } from "@/app/actions";
import { ENVIRONMENTS, PRIORITIES, STATUSES, TYPES } from "@/lib/constants";
import type { Lookups } from "@/lib/queries";
import type { Issue } from "@/lib/schema";
import { Avatar, cx, describeChange, dueState, EnvRail, PriorityIcon, SourceBadge, StatusDot, timeAgo, TypeIcon } from "./ui";
import { Sparkles } from "lucide-react";
import { celebrate } from "@/lib/celebrate";

type TimelineItem = {
  kind: "comment" | "activity";
  id: number;
  createdAt: string;
  userName: string | null;
  source: string;
  body?: string;
  action?: string;
  detail?: string | null;
};

function Prop({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2 py-1">
      <span className="type-subtitle2 text-ink-3">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const ghostSelect =
  "field h-8 cursor-pointer border-transparent bg-transparent py-0 pl-2 type-subtitle2 hover:border-line hover:bg-well";

export function IssueDetail({ issue, lookups, timeline, meta }: {
  issue: Issue;
  lookups: Lookups;
  timeline: TimelineItem[];
  meta: { reporterName: string | null; projectKey: string };
}) {
  const [pending, start] = useTransition();
  const [v, setV] = useState(issue);
  const [editingDesc, setEditingDesc] = useState(false);
  const [desc, setDesc] = useState(issue.description);
  const [comment, setComment] = useState("");

  function save(patch: Partial<Issue>) {
    if (patch.status === "done" && v.status !== "done") celebrate();
    setV((p) => ({ ...p, ...patch }));
    start(async () => { await patchIssue(issue.id, patch as Record<string, unknown>); });
  }

  const due = dueState(v.dueDate, v.status);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <div className="card p-6">
          <input
            defaultValue={v.title}
            aria-label="Title"
            onBlur={(e) => e.target.value.trim() && e.target.value !== v.title && save({ title: e.target.value.trim() })}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            className="-mx-2 w-[calc(100%+1rem)] rounded-lg border border-transparent bg-transparent px-2 py-1 type-h4 leading-tight tracking-[-0.015em] text-ink outline-none hover:border-line focus:border-signal focus:bg-paper"
          />
          <div className="mt-4">
            {editingDesc ? (
              <div className="space-y-2">
                <textarea autoFocus value={desc} onChange={(e) => setDesc(e.target.value)} rows={10} className="field resize-y leading-relaxed" />
                <div className="flex justify-end gap-2">
                  <button className="btn-ghost btn-sm" onClick={() => { setDesc(v.description); setEditingDesc(false); }}>Cancel</button>
                  <button className="btn-primary btn-sm" onClick={() => { save({ description: desc }); setEditingDesc(false); }}>Save</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setEditingDesc(true)} className="-mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left hover:bg-hover">
                {v.description ? (
                  <p className="whitespace-pre-wrap leading-relaxed text-ink-2">{v.description}</p>
                ) : (
                  <p className="text-ink-4">Add a description…</p>
                )}
              </button>
            )}
          </div>
        </div>

        <section>
          <h2 className="mb-3 type-subtitle1 text-ink">Activity</h2>
          <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-line">
            {timeline.map((t) =>
              t.kind === "comment" ? (
                <li key={`c${t.id}`} className="relative flex gap-3">
                  {t.source === "standup" ? (
                    <span className="relative grid size-6 shrink-0 place-items-center rounded-full bg-ai-soft text-ai ring-4 ring-canvas"><Sparkles size={12} strokeWidth={2.25} /></span>
                  ) : (
                    <Avatar name={t.userName} size={24} className="relative ring-4 ring-canvas" />
                  )}
                  <div className="card min-w-0 flex-1 px-4 py-3">
                    <p className="flex items-center gap-2 type-body3">
                      <span className="font-semibold text-ink">{t.source === "standup" ? "Standup" : t.userName}</span>
                      <SourceBadge source={t.source} />
                      <span className="text-ink-4">{timeAgo(t.createdAt)}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-ink-2">{t.body?.replace(/\*\*(.+?)\*\*/g, "$1")}</p>
                  </div>
                </li>
              ) : (
                <li key={`a${t.id}`} className="relative flex items-center gap-3 type-body3 text-ink-3">
                  <span className="relative grid size-6 shrink-0 place-items-center">
                    <span className={cx("size-2 rounded-full ring-4 ring-canvas", t.source === "standup" ? "bg-ai" : "bg-ink-4")} />
                  </span>
                  <span>
                    <span className="font-semibold text-ink-2">{t.source === "standup" ? "Standup" : t.userName ?? "Someone"}</span>{" "}
                    {describeChange(t.action ?? "", t.detail ?? null)}
                    <span className="ml-2 text-ink-4">{timeAgo(t.createdAt)}</span>
                  </span>
                </li>
              ),
            )}
          </ol>
          <form
            className="mt-5 flex gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!comment.trim()) return;
              const body = comment;
              setComment("");
              start(async () => { await addCommentAction(issue.id, body); });
            }}
          >
            <div className="card flex-1 p-1.5">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit(); }}
                rows={2}
                placeholder="Leave an update or a question…"
                aria-label="Comment"
                className="w-full resize-none border-0 bg-transparent px-2.5 py-1.5 outline-none placeholder:text-ink-4"
              />
              <div className="flex items-center justify-between px-1.5 pb-0.5">
                <span className="type-caption text-ink-4"><kbd className="kbd">⌘</kbd> <kbd className="kbd">Enter</kbd> to send</span>
                <button className="btn-primary btn-sm" disabled={!comment.trim() || pending}>Comment</button>
              </div>
            </div>
          </form>
        </section>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-6">
        <div className="card p-4">
          <p className="eyebrow mb-2">Environment</p>
          <div className="mb-1"><EnvRail env={v.environment} /></div>
          <div className="mt-3 grid grid-cols-4 gap-1 rounded-lg bg-well p-1 shadow-[inset_0_0_0_1px_var(--color-line)]" role="radiogroup" aria-label="Environment">
            {ENVIRONMENTS.map((e) => (
              <button
                key={e.id}
                role="radio"
                aria-checked={v.environment === e.id}
                onClick={() => save({ environment: e.id })}
                className={cx("rounded-md py-1.5 type-body5 transition-colors duration-150",
                  v.environment === e.id ? "bg-paper text-ink shadow-card" : "text-ink-3 hover:text-ink-2")}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>

        <div className="card divide-y divide-line-soft px-4 py-2">
          <div className="pb-2">
            <Prop label="Status">
              <div className="flex items-center gap-1 pl-2">
                <StatusDot status={v.status} />
                <select value={v.status} onChange={(e) => save({ status: e.target.value })} className={ghostSelect} aria-label="Status">
                  {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
            </Prop>
            <Prop label="Assignee">
              <div className="flex items-center gap-1 pl-2">
                <Avatar name={lookups.users.find((u) => u.id === v.assigneeId)?.name} size={20} />
                <select value={v.assigneeId ?? ""} onChange={(e) => save({ assigneeId: e.target.value ? Number(e.target.value) : null })} className={ghostSelect} aria-label="Assignee">
                  <option value="">Unassigned</option>
                  {lookups.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </Prop>
            <Prop label="Client">
              <select value={v.clientId ?? ""} onChange={(e) => save({ clientId: e.target.value ? Number(e.target.value) : null })} className={ghostSelect} aria-label="Client">
                <option value="">Generic</option>
                {lookups.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Prop>
            <Prop label="Deadline">
              <input
                type="date"
                value={v.dueDate ?? ""}
                onChange={(e) => save({ dueDate: e.target.value || null })}
                aria-label="Deadline"
                className={cx(ghostSelect, "tabular-nums", due === "overdue" && "text-bad", due === "soon" && "text-warn")}
              />
            </Prop>
          </div>
          <div className="py-2">
            <Prop label="Priority">
              <div className="flex items-center gap-1 pl-2">
                <PriorityIcon priority={v.priority} />
                <select value={v.priority} onChange={(e) => save({ priority: e.target.value })} className={ghostSelect} aria-label="Priority">
                  {PRIORITIES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
            </Prop>
            <Prop label="Type">
              <div className="flex items-center gap-1 pl-2">
                <TypeIcon type={v.type} size={14} />
                <select value={v.type} onChange={(e) => save({ type: e.target.value })} className={ghostSelect} aria-label="Type">
                  {TYPES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
            </Prop>
            <Prop label="Points">
              <input
                type="number"
                min={0}
                defaultValue={v.points ?? ""}
                placeholder="—"
                aria-label="Story points"
                onBlur={(e) => { const n = e.target.value === "" ? null : Number(e.target.value); if (n !== v.points) save({ points: n }); }}
                className={cx(ghostSelect, "w-24 tabular-nums")}
              />
            </Prop>
          </div>
          <div className="pt-2 type-caption text-ink-3">
            <p className="py-1">Reported by <span className="font-semibold text-ink-2">{meta.reporterName ?? "Standup"}</span> · {timeAgo(issue.createdAt)}</p>
            <p className="py-1">Updated {timeAgo(v.updatedAt)}{pending && <span className="ml-1 text-signal">· saving…</span>}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
