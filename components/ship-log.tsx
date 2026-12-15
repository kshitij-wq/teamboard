import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Avatar, describeChange, timeAgo } from "./ui";

type Entry = { id: number; action: string; detail: string | null; source: string; createdAt: string; userName: string | null; issueKey: string | null; issueTitle: string | null };

/** What the team has been doing, in plain sentences. */
export function ShipLog({ entries }: { entries: Entry[] }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-paper shadow-card">
      <header className="flex items-center justify-between border-b border-line-soft px-5 py-3.5">
        <h2 className="display text-[24px] text-ink">Team activity</h2>
        <span className="flex items-center gap-1.5 text-[12px] text-ink-4"><span className="size-1.5 animate-pulse rounded-full bg-ok-dot" /> Live</span>
      </header>
      {entries.length === 0 ? (
        <p className="px-5 py-6 text-[13px] text-ink-4">Nothing yet. Updates show up here as the team works.</p>
      ) : (
        <ol className="max-h-[440px] overflow-y-auto px-2 py-2">
          {entries.map((e) => {
            const fromStandup = e.source === "standup";
            const who = fromStandup ? "Standup" : (e.userName ?? "Someone").split(" ")[0];
            const done = e.detail?.includes("→ Done");
            return (
              <li key={e.id}>
                <Link href={e.issueKey ? `/issues/${e.issueKey}` : "#"} className="flex gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-hover">
                  {fromStandup ? (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ai-soft text-ai"><Sparkles size={13} /></span>
                  ) : (
                    <Avatar name={e.userName} size={28} />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-snug text-ink-3">
                      <span className="font-medium text-ink-2">{who}</span>{" "}
                      <span className={done ? "text-ok-dot" : undefined}>{e.action === "created" ? "added a task" : describeChange(e.action, e.detail)}</span>
                    </p>
                    {e.issueTitle && <p className="mt-0.5 truncate text-[13px] text-ink">{e.issueTitle}</p>}
                  </div>
                  <span className="shrink-0 pt-0.5 text-[11.5px] text-ink-4">{timeAgo(e.createdAt)}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
