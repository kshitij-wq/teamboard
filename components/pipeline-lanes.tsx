import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { IssueRow } from "@/lib/queries";
import { Avatar, cx } from "./ui";

const LANES = [
  { id: "local", label: "Local", hint: "on a developer’s machine", dot: "bg-ink-4", glow: "from-white/[0.04]", text: "text-ink-2", bar: "bg-ink-4" },
  { id: "dev", label: "Dev", hint: "on the shared dev server", dot: "bg-info-dot", glow: "from-info-dot/[0.10]", text: "text-info-dot", bar: "bg-info-dot" },
  { id: "demo", label: "Demo", hint: "ready to show clients", dot: "bg-sun", glow: "from-sun/[0.10]", text: "text-sun", bar: "bg-sun" },
  { id: "production", label: "Prod", hint: "live for customers", dot: "bg-ok-dot", glow: "from-ok-dot/[0.10]", text: "text-ok-dot", bar: "bg-ok-dot" },
] as const;

/** Signature view: where every live task sits on the road from laptop to production. */
export function PipelineLanes({ issues }: { issues: IssueRow[] }) {
  const live = issues.filter((i) => i.status !== "backlog");
  const total = Math.max(1, live.length);
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {LANES.map((lane, idx) => {
        const items = live.filter((i) => i.environment === lane.id).sort((a, b) => Number(a.status === "done") - Number(b.status === "done"));
        return (
          <section key={lane.id} className={cx("relative overflow-hidden rounded-2xl bg-paper shadow-card")}>
            <div className={cx("pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b to-transparent", lane.glow)} />
            <header className="relative flex items-end justify-between px-4 pb-3 pt-4">
              <div>
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
                  <span className={cx("size-1.5 rounded-full", lane.dot)} /> {String(idx + 1).padStart(2, "0")} · {lane.label}
                </p>
                <p className="mt-0.5 text-[11.5px] text-ink-4">{lane.hint}</p>
                <p className={cx("mt-1 font-mono text-[34px] font-medium leading-none tabular-nums", items.length ? lane.text : "text-ink-4")}>
                  {items.length}
                </p>
              </div>
              <Link href={`/issues?env=${lane.id}`} className="grid size-8 place-items-center rounded-lg text-ink-4 transition-colors hover:bg-hover hover:text-ink" aria-label={`All tasks on ${lane.label}`}>
                <ArrowUpRight size={16} />
              </Link>
            </header>
            <div className="relative mx-4 mb-3 h-1 overflow-hidden rounded-full bg-white/[0.05]">
              <div className={cx("h-full rounded-full", lane.bar)} style={{ width: `${(items.length / total) * 100}%` }} />
            </div>
            <ul className="relative space-y-px px-2 pb-2">
              {items.slice(0, 4).map((i) => (
                <li key={i.id}>
                  <Link href={`/issues/${i.key}`} className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-hover">
                    <span className={cx("w-14 shrink-0 font-mono text-[11px]", i.status === "done" ? "text-ink-4 line-through" : "text-ink-3")}>{i.key}</span>
                    <span className={cx("min-w-0 flex-1 truncate text-[13px]", i.status === "done" ? "text-ink-3" : "text-ink-2 group-hover:text-ink")}>{i.title}</span>
                    <Avatar name={i.assigneeName} size={18} />
                  </Link>
                </li>
              ))}
              {items.length === 0 && <li className="px-2 py-3 font-mono text-[11px] text-ink-4">nothing here yet</li>}
              {items.length > 4 && (
                <li><Link href={`/issues?env=${lane.id}`} className="block px-2 py-1.5 font-mono text-[11px] text-ink-4 hover:text-ink-2">+{items.length - 4} more</Link></li>
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
