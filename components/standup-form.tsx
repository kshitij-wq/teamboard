"use client";
import { useActionState } from "react";
import { saveStandup } from "@/app/actions";

export function StandupForm({ date, initial }: { date: string; initial?: { yesterday: string; today: string; blockers: string } }) {
  const [state, run, pending] = useActionState(saveStandup, undefined);
  const fields = [
    { name: "yesterday", label: "Since last standup", placeholder: "Finished CMP-14 payroll export; reviewed Priya’s PR" },
    { name: "today", label: "Today", placeholder: "CMP-18 — wire the leave balance API to the dashboard" },
    { name: "blockers", label: "Blocked on", placeholder: "Nothing — or what you need and from whom" },
  ] as const;
  return (
    <form action={run} className="space-y-3">
      <input type="hidden" name="date" value={date} />
      {fields.map((f) => (
        <label key={f.name} className="block">
          <span className={`mb-1 block text-[13px] font-semibold ${f.name === "blockers" ? "text-bad" : "text-ink-2"}`}>{f.label}</span>
          <textarea name={f.name} defaultValue={initial?.[f.name] ?? ""} rows={f.name === "blockers" ? 1 : 2} placeholder={f.placeholder} className="field resize-y" />
        </label>
      ))}
      <div className="flex items-center justify-end gap-3">
        {state?.ok && <span className="text-[13px] font-semibold text-ok">Saved</span>}
        <button className="btn-primary h-9" disabled={pending}>{pending ? "Saving…" : initial ? "Update" : "Post update"}</button>
      </div>
    </form>
  );
}
