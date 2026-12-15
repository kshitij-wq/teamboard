import Link from "next/link";
import { cx } from "./ui";

type Entry = { id: number; action: string; detail: string | null; source: string; createdAt: string; userName: string | null; issueKey: string | null; issueTitle: string | null };

function hhmm(iso: string) {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

/** Team activity, rendered like `git log --oneline`. */
export function ShipLog({ entries }: { entries: Entry[] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-paper shadow-card">
      <div className="flex items-center gap-2 border-b border-line-soft px-4 py-2.5">
        <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-white/10" /><i className="size-2.5 rounded-full bg-white/10" /><i className="size-2.5 rounded-full bg-white/10" /></span>
        <span className="ml-1 text-[13px] font-medium text-ink-2">Team activity</span>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] text-ink-4"><span className="size-1.5 animate-pulse rounded-full bg-ok-dot" /> live</span>
      </div>
      {entries.length === 0 ? (
        <p className="px-4 py-6 font-mono text-[12px] text-ink-4">$ nothing shipped yet. be the first.</p>
      ) : (
        <ol className="max-h-[420px] space-y-0.5 overflow-y-auto px-2 py-2 font-mono text-[12px] leading-relaxed">
          {entries.map((e) => {
            const who = e.source === "standup" ? "claude" : (e.userName ?? "someone").split(" ")[0].toLowerCase();
            const done = e.detail?.includes("→ Done");
            const blocked = e.detail?.includes("→ Blocked");
            const verb = e.action === "created" ? "+ new" : done ? "✓ done" : blocked ? "✕ blocked" : "~";
            const verbCls = e.action === "created" ? "text-accent" : done ? "text-ok-dot" : blocked ? "text-bad-light" : "text-ink-4";
            return (
              <li key={e.id}>
                <Link href={e.issueKey ? `/issues/${e.issueKey}` : "#"} className="flex items-baseline gap-2.5 rounded-md px-2 py-1 transition-colors hover:bg-hover">
                  <span className="w-11 shrink-0 tabular-nums text-ink-4">{hhmm(e.createdAt)}</span>
                  <span className={cx("w-14 shrink-0 truncate", e.source === "standup" ? "text-violet-ink" : "text-signal-light")}>{who}</span>
                  <span className={cx("shrink-0", verbCls)}>{verb}</span>
                  {e.issueKey && <span className="shrink-0 text-ink-2">{e.issueKey}</span>}
                  <span className="min-w-0 truncate text-ink-3">
                    {e.action === "created" ? e.issueTitle : done || blocked ? "" : e.detail}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
