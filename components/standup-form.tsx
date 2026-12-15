"use client";
import { useActionState } from "react";
import { saveStandup } from "@/app/actions";

export function StandupForm({ date, initial, compact }: { date: string; initial?: { yesterday: string; today: string; blockers: string }; compact?: boolean }) {
  const [state, run, pending] = useActionState(saveStandup, undefined);
  const fields = [
    { name: "yesterday", label: "Since last standup", placeholder: "Finished the payroll export, reviewed Priya’s changes" },
    { name: "today", label: "Today", placeholder: "Leave balance widget on the dashboard" },
    { name: "blockers", label: "Blocked on", placeholder: "Nothing, or what you need and from whom" },
  ] as const;
  return (
    <form action={run} className="space-y-3">
      <input type="hidden" name="date" value={date} />
      {fields.map((f) => (
        <label key={f.name} className="block">
          <span className={`mb-1 block ${compact ? "text-[12px] font-medium" : "type-subtitle2"} ${f.name === "blockers" ? "text-bad-light" : compact ? "text-ink-4" : "text-ink-2"}`}>{f.label}</span>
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
