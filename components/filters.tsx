"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { ENVIRONMENTS, PRIORITIES, STATUSES, TYPES } from "@/lib/constants";
import type { Lookups } from "@/lib/queries";
import { cx } from "./ui";

type Key = "project" | "assignee" | "client" | "env" | "status" | "type" | "priority";

export function Filters({ lookups, show }: { lookups: Lookups; show: Key[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v); else next.delete(k);
    router.replace(`${path}?${next}`, { scroll: false });
  };
  const opts: Record<Key, { label: string; options: { value: string; label: string }[] }> = {
    project: { label: "Project", options: lookups.projects.map((p) => ({ value: p.key, label: `${p.key} · ${p.name}` })) },
    assignee: {
      label: "Assignee",
      options: [{ value: "me", label: "Me" }, { value: "none", label: "Unassigned" }, ...lookups.users.map((u) => ({ value: String(u.id), label: u.name }))],
    },
    client: { label: "Client", options: [{ value: "generic", label: "Generic" }, ...lookups.clients.map((c) => ({ value: String(c.id), label: c.name }))] },
    env: { label: "Environment", options: ENVIRONMENTS.map((e) => ({ value: e.id, label: e.label })) },
    status: { label: "Status", options: STATUSES.map((s) => ({ value: s.id, label: s.label })) },
    type: { label: "Type", options: TYPES.map((t) => ({ value: t.id, label: t.label })) },
    priority: { label: "Priority", options: PRIORITIES.map((p) => ({ value: p.id, label: p.label })) },
  };
  const activeCount = show.filter((k) => sp.get(k)).length + (sp.get("q") ? 1 : 0);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {show.map((k) => {
        const v = sp.get(k) ?? "";
        return (
          <label key={k} className="relative">
            <span className="sr-only">{opts[k].label}</span>
            <select
              value={v}
              onChange={(e) => set(k, e.target.value)}
              className={cx(
                "field h-8 w-auto cursor-pointer py-0 pl-2.5 text-[13px] font-semibold",
                v ? "border-signal/40 bg-signal-soft text-signal-dark" : "bg-paper text-ink-2",
              )}
            >
              <option value="">{opts[k].label}: All</option>
              {opts[k].options.map((o) => <option key={o.value} value={o.value}>{opts[k].label}: {o.label}</option>)}
            </select>
          </label>
        );
      })}
      {sp.get("q") && (
        <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-signal-soft pl-2.5 pr-1 text-[13px] font-semibold text-signal-dark">
          “{sp.get("q")}”
          <button onClick={() => set("q", "")} className="grid size-6 place-items-center rounded hover:bg-signal-tint" aria-label="Clear search"><X size={13} /></button>
        </span>
      )}
      {activeCount > 0 && (
        <button onClick={() => router.replace(path)} className="btn-ghost h-8 px-2 text-[13px]">Clear</button>
      )}
    </div>
  );
}
