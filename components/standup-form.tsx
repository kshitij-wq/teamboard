"use client";
import { useActionState } from "react";
import { saveStandup } from "@/app/actions";

export function StandupForm({ date, initial, compact }: { date: string; initial?: { yesterday: string; today: string; blockers: string }; compact?: boolean }) {
  const [state, run, pending] = useActionState(saveStandup, undefined);
  const fields = [
    { name: "yesterday", label: compact ? "shipped" : "Since last standup", placeholder: "merged CMP-14 payroll export, reviewed priya’s PR" },
    { name: "today", label: compact ? "next" : "Today", placeholder: "CMP-18 · leave balance API → dashboard" },
    { name: "blockers", label: compact ? "blocked on" : "Blocked on", placeholder: "nothing, or what you need and from whom" },
  ] as const;
  return (
    <form action={run} className="space-y-3">
      <input type="hidden" name="date" value={date} />
      {fields.map((f) => (
        <label key={f.name} className="block">
          <span className={`mb-1 block ${compact ? "font-mono text-[10.5px] uppercase tracking-[0.12em]" : "type-subtitle2"} ${f.name === "blockers" ? "text-bad-light" : compact ? "text-ink-4" : "text-ink-2"}`}>{f.label}</span>
          <textarea name={f.name} defaultValue={initial?.[f.name] ?? ""} rows={f.name === "blockers" || compact ? 1 : 2} placeholder={f.placeholder} className="field resize-y" />
        </label>
      ))}
      <div className="flex items-center justify-end gap-3">
        {state?.ok && <span className="type-subtitle2 text-ok">Saved</span>}
        <button className="btn-primary h-9" disabled={pending}>{pending ? "Saving…" : initial ? "Update" : "Post update"}</button>
      </div>
    </form>
  );
}
