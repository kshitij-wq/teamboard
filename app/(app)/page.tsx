import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { IssueRow } from "@/components/issue-row";
import { Avatar, Empty, SourceBadge, DueDate, timeAgo } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { STATUSES, todayISO } from "@/lib/constants";
import { listIssues, recentActivity, standupsFor } from "@/lib/queries";

export const metadata = { title: "My work" };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function Home() {
  const me = await requireUser();
  const today = todayISO();
  const [mine, all, feed, todays] = await Promise.all([
    listIssues({ assignee: "me" }, me.id),
    listIssues({}),
    recentActivity(8),
    standupsFor(today),
  ]);

  const active = mine.filter((i) => i.status !== "done");
  const groups = (["in_progress", "in_review", "blocked", "todo", "backlog"] as const)
    .map((s) => ({ s, label: STATUSES.find((x) => x.id === s)!.label, items: active.filter((i) => i.status === s) }))
    .filter((g) => g.items.length);
  const weekAhead = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const deadlines = all
    .filter((i) => i.dueDate && i.status !== "done" && i.dueDate <= weekAhead)
    .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
    .slice(0, 8);
  const myStandup = todays.find((t) => t.s.userId === me.id)?.s;
  const inProgress = active.filter((i) => i.status === "in_progress").length;
  const overdue = active.filter((i) => i.dueDate && i.dueDate < today).length;

  return (
    <div className="mx-auto max-w-[1240px] px-8 pb-16 pt-7">
      <header className="mb-6">
        <p className="eyebrow">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="mt-1 text-[28px] font-bold tracking-[-0.02em] text-ink">
          {greeting()}, {me.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-[15px] text-ink-3">
          <span className="font-semibold text-ink-2 tabular-nums">{inProgress}</span> in progress
          <span className="mx-2 text-ink-4">·</span>
          <span className="font-semibold text-ink-2 tabular-nums">{active.length}</span> open on your plate
          {overdue > 0 && (<><span className="mx-2 text-ink-4">·</span><span className="font-semibold text-bad tabular-nums">{overdue} overdue</span></>)}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card h-fit overflow-hidden">
          <div className="flex items-center justify-between border-b border-line-soft px-4 py-3">
            <h2 className="text-[15px] font-bold text-ink">On your plate</h2>
            <Link href="/board?assignee=me" className="inline-flex items-center gap-1 text-[13px] font-semibold text-signal hover:text-signal-dark">
              Open on board <ArrowRight size={14} strokeWidth={2} />
            </Link>
          </div>
          {groups.length === 0 ? (
            <div className="p-6"><Empty title="Nothing assigned to you">Pick something up from the <Link className="font-semibold text-signal" href="/board">board</Link>, or press <kbd className="kbd">C</kbd> to create a ticket.</Empty></div>
          ) : (
            groups.map((g) => (
              <div key={g.s}>
                <div className="flex items-center gap-2 bg-well px-4 py-1.5">
                  <span className="text-[12px] font-bold text-ink-2">{g.label}</span>
                  <span className="text-[12px] font-semibold text-ink-4 tabular-nums">{g.items.length}</span>
                </div>
                <div className="divide-y divide-line-soft">
                  {g.items.map((i) => <IssueRow key={i.id} issue={i} showAssignee={false} />)}
                </div>
              </div>
            ))
          )}
        </section>

        <aside className="space-y-6">
          <section className={`card p-4 ${myStandup ? "" : "ring-2 ring-orange/30"}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-ink">Your standup</h2>
              {myStandup ? <SourceBadge source={myStandup.source} /> : <span className="text-[12px] font-semibold text-orange">Not posted</span>}
            </div>
            {myStandup ? (
              <dl className="mt-3 space-y-2.5 text-[13px]">
                {myStandup.today && (<div><dt className="eyebrow">Today</dt><dd className="mt-0.5 whitespace-pre-line text-ink-2">{myStandup.today}</dd></div>)}
                {myStandup.blockers && (<div><dt className="eyebrow text-bad">Blocked on</dt><dd className="mt-0.5 whitespace-pre-line text-ink-2">{myStandup.blockers}</dd></div>)}
              </dl>
            ) : (
              <p className="mt-2 text-[13px] text-ink-3">
                Post it here, or it’ll be filled in from the standup call once Claude processes the meeting.
              </p>
            )}
            <Link href="/standup" className="btn-outline mt-3 h-8 w-full text-[13px]">{myStandup ? "Edit standup" : "Post standup"}</Link>
          </section>

          <section className="card p-4">
            <h2 className="text-[15px] font-bold text-ink">Deadlines this week</h2>
            {deadlines.length === 0 ? (
              <p className="mt-2 text-[13px] text-ink-3">No team deadlines in the next 7 days.</p>
            ) : (
              <ul className="mt-2 -mx-2">
                {deadlines.map((i) => (
                  <li key={i.id}>
                    <Link href={`/issues/${i.key}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-hover">
                      <Avatar name={i.assigneeName} size={20} />
                      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink-2">{i.title}</span>
                      <DueDate due={i.dueDate} status={i.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-4">
            <h2 className="text-[15px] font-bold text-ink">Team activity</h2>
            {feed.length === 0 ? (
              <p className="mt-2 text-[13px] text-ink-3">Nothing yet.</p>
            ) : (
              <ol className="mt-3 space-y-3">
                {feed.map((a) => (
                  <li key={a.id} className="flex gap-2.5 text-[13px]">
                    {a.source === "standup" ? (
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#F3EEFF] text-[#5B3FD9]"><Sparkles size={11} strokeWidth={2.25} /></span>
                    ) : (
                      <Avatar name={a.userName} size={20} />
                    )}
                    <p className="min-w-0 leading-snug text-ink-3">
                      <span className="font-semibold text-ink-2">{a.source === "standup" ? "Standup" : a.userName ?? "Someone"}</span>{" "}
                      {a.action === "created" ? "created" : a.detail ?? a.action}{" "}
                      {a.issueKey && (
                        <Link href={`/issues/${a.issueKey}`} className="font-semibold text-ink-2 hover:text-signal">
                          {a.action === "created" ? a.issueTitle : a.issueKey}
                        </Link>
                      )}
                      <span className="block text-[12px] text-ink-4">{timeAgo(a.createdAt)}</span>
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
