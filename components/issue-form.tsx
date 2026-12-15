"use client";
import { useActionState } from "react";
import { createIssueAction } from "@/app/actions";
import { ENVIRONMENTS, PRIORITIES, STATUSES, TYPES } from "@/lib/constants";
import type { Lookups } from "@/lib/queries";
import { cx } from "./ui";

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink-2">{label}</span>
      {children}
    </label>
  );
}

export function IssueForm({ lookups, meId, defaults }: { lookups: Lookups; meId: number; defaults: Record<string, string | undefined> }) {
  const [state, run, pending] = useActionState(createIssueAction, undefined);
  const defaultProject = lookups.projects.find((p) => p.key === defaults.project)?.id ?? lookups.projects[0]?.id;
  return (
    <form action={run} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="card space-y-4 p-6">
        <input
          name="title"
          required
          autoFocus
          placeholder="What needs doing?"
          aria-label="Title"
          className="w-full border-0 bg-transparent text-[22px] font-bold tracking-[-0.01em] text-ink outline-none placeholder:text-ink-4"
        />
        <textarea
          name="description"
          rows={12}
          placeholder={"Context, acceptance criteria, links…\n\nMarkdown-style lists work fine."}
          aria-label="Description"
          className="field min-h-64 resize-y leading-relaxed"
        />
        {state?.error && <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 text-[13px] font-semibold text-bad">{state.error}</p>}
        <div className="flex justify-end gap-2 border-t border-line-soft pt-4">
          <button type="button" onClick={() => history.back()} className="btn-ghost">Cancel</button>
          <button className="btn-primary" disabled={pending}>{pending ? "Creating…" : "Create ticket"}</button>
        </div>
      </div>

      <div className="card h-fit space-y-4 p-5">
        <Field label="Project">
          <select name="projectId" defaultValue={defaultProject} className="field">
            {lookups.projects.map((p) => <option key={p.id} value={p.id}>{p.key} · {p.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <select name="type" defaultValue={defaults.type ?? "feature"} className="field">
              {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Priority">
            <select name="priority" defaultValue="medium" className="field">
              {PRIORITIES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Status">
          <select name="status" defaultValue={defaults.status ?? "todo"} className="field">
            {STATUSES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </Field>
        <Field label="Assignee">
          <select name="assigneeId" defaultValue={String(meId)} className="field">
            <option value="">Unassigned</option>
            {lookups.users.map((u) => <option key={u.id} value={u.id}>{u.name}{u.id === meId ? " (me)" : ""}</option>)}
          </select>
        </Field>
        <Field label="Client">
          <select name="clientId" defaultValue="" className="field">
            <option value="">Generic (all clients)</option>
            {lookups.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Environment">
          <div className="grid grid-cols-4 gap-1 rounded-lg bg-well p-1 shadow-[inset_0_0_0_1px_var(--color-line)]">
            {ENVIRONMENTS.map((e) => (
              <label key={e.id} className="cursor-pointer">
                <input type="radio" name="environment" value={e.id} defaultChecked={e.id === "local"} className="peer sr-only" />
                <span className="block rounded-md py-1.5 text-center text-[12px] font-semibold text-ink-3 transition-colors duration-150 peer-checked:bg-paper peer-checked:text-ink peer-checked:shadow-card peer-focus-visible:ring-2 peer-focus-visible:ring-signal">
                  {e.label}
                </span>
              </label>
            ))}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Deadline"><input type="date" name="dueDate" className="field" /></Field>
          <Field label="Points"><input type="number" name="points" min={0} max={100} placeholder="—" className="field tabular-nums" /></Field>
        </div>
      </div>
    </form>
  );
}
