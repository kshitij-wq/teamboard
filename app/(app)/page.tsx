import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CaptureBar } from "@/components/capture-bar";
import { PipelineLanes } from "@/components/pipeline-lanes";
import { ShipLog } from "@/components/ship-log";
import { StandupForm } from "@/components/standup-form";
import { Avatar, cx, DueDate, EnvRail, PriorityIcon, SourceBadge, StatusDot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/constants";
import { listIssues, lookups, recentActivity, standupDates, standupsFor } from "@/lib/queries";

export const metadata = { title: "Home" };

function hello(h: number) {
  return h < 12 ? "gm" : h < 18 ? "hey" : "evening";
}

/** Consecutive weekdays with a standup, counting back from today (or the last weekday if today isn't posted yet). */
function streak(dates: string[]) {
  const have = new Set(dates);
  const d = new Date();
  const iso = () => todayISO(d);
  const step = () => { do d.setDate(d.getDate() - 1); while (d.getDay() === 0 || d.getDay() === 6); };
  if (d.getDay() === 0 || d.getDay() === 6 || !have.has(iso())) step();
  let n = 0;
  while (have.has(iso())) { n++; step(); }
  return n;
}

function plural(n: number, one: string, many = one + "s") { return `${n} ${n === 1 ? one : many}`; }

const ORDER: Record<string, number> = { blocked: 0, in_progress: 1, in_review: 2, todo: 3, backlog: 4 };

export default async function Home() {
  const me = await requireUser();
  const today = todayISO();
  const [all, feed, todays, dates, l] = await Promise.all([
    listIssues({}),
    recentActivity(16),
    standupsFor(today),
    standupDates(me.id),
    lookups(),
  ]);

  const mine = all.filter((i) => i.assigneeId === me.id && i.status !== "done").sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9));
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const weekAhead = todayISO(new Date(Date.now() + 7 * 86400000));
  const shipped = all.filter((i) => i.status === "done" && i.updatedAt >= weekAgo).length;
  const dueSoon = all.filter((i) => i.dueDate && i.status !== "done" && i.dueDate <= weekAhead).length;
  const myStandup = todays.find((t) => t.s.userId === me.id)?.s;
  const posted = new Set(todays.map((t) => t.s.userId));
  const days = streak(dates);

  const doing = mine.filter((i) => i.status === "in_progress").length;
  const review = mine.filter((i) => i.status === "in_review").length;
  const blocked = mine.filter((i) => i.status === "blocked").length;
  const summary =
    mine.length === 0
      ? "Your queue is empty. Pick something up from the board, or press C to add a task."
      : `${doing ? `${plural(doing, "thing")} in flight` : "Nothing in flight yet"}${review ? `, ${review} waiting on review` : ""}${blocked ? `, and ${blocked} blocked` : ", nothing blocked"}.`;

  const now = new Date();
  return (
    <div className="relative">
      {/* hero glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(60%_80%_at_20%_0%,rgb(255_108_64/0.14),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-dots [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="relative mx-auto max-w-[1320px] px-10 pb-20 pt-12">
        <header className="flex flex-wrap items-end justify-between gap-8">
          <div className="min-w-0">
            <p className="eyebrow">
              {now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).toLowerCase()} · {l.users.length} on the team
            </p>
            <h1 className="display mt-3 text-[64px] text-ink">
              {hello(now.getHours())}, <span className="bg-gradient-to-r from-sun to-accent bg-clip-text pr-2 text-transparent">{me.name.split(" ")[0]}</span>
            </h1>
            <p className="mt-3 max-w-xl text-[16px] text-ink-3">{summary}</p>
          </div>

          <dl className="flex gap-3">
            {[
              { k: "standup streak", v: days, unit: days === 1 ? "day" : "days", icon: "🔥", cls: days ? "text-sun" : "text-ink-4" },
              { k: "done this week", v: shipped, unit: "by the team", icon: "🚀", cls: shipped ? "text-ok-dot" : "text-ink-4" },
              { k: "due in 7 days", v: dueSoon, unit: "tasks", icon: "⏳", cls: dueSoon ? "text-accent" : "text-ink-4" },
            ].map((s) => (
              <div key={s.k} className="min-w-[132px] rounded-2xl bg-paper/80 px-4 py-3 shadow-card backdrop-blur">
                <dt className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-4"><span aria-hidden>{s.icon}</span>{s.k}</dt>
                <dd className="mt-1.5 flex items-baseline gap-1.5">
                  <span className={cx("font-mono text-[28px] font-medium leading-none tabular-nums", s.cls)}>{s.v}</span>
                  <span className="text-[12px] text-ink-4">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="mt-8"><CaptureBar /></div>

        <section className="mt-10">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="display text-[28px] text-ink">The pipeline</h2>
            <p className="text-[13px] text-ink-4">Where every task is right now, from someone’s laptop to live for clients</p>
          </div>
          <PipelineLanes issues={all} />
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="display text-[28px] text-ink">Your tasks</h2>
              <Link href="/board?assignee=me" className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-4 hover:text-accent">
                open board <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="overflow-hidden rounded-2xl bg-paper shadow-card">
              {mine.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="display text-[26px] text-ink-2">Inbox zero.</p>
                  <p className="mt-1 text-[13px] text-ink-4">Press <kbd className="kbd">C</kbd> to capture something, or grab a task from the board.</p>
                </div>
              ) : (
                <ul className="divide-y divide-line-soft">
                  {mine.map((i) => (
                    <li key={i.id}>
                      <Link href={`/issues/${i.key}`} className="group grid grid-cols-[14px_16px_68px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-hover">
                        <StatusDot status={i.status} />
                        <PriorityIcon priority={i.priority} />
                        <span className="font-mono text-[11.5px] text-ink-4">{i.key}</span>
                        <span className="truncate text-[14px] text-ink-2 group-hover:text-ink">{i.title}</span>
                        <span className="flex items-center gap-4">
                          {i.clientName && <span className="hidden font-mono text-[11px] text-accent/80 md:inline">#{i.clientName.toLowerCase().replace(/\s+/g, "")}</span>}
                          <span className="hidden w-[96px] lg:inline-flex"><EnvRail env={i.environment} compact /></span>
                          <span className="w-[70px] text-right"><DueDate due={i.dueDate} status={i.status} /></span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <aside className="space-y-6">
            <section className={cx("rounded-2xl bg-paper p-5 shadow-card", !myStandup && "ring-1 ring-accent/30")}>
              <div className="flex items-center justify-between">
                <h2 className="display text-[24px] text-ink">Standup</h2>
                {myStandup ? <SourceBadge source={myStandup.source} /> : <span className="font-mono text-[11px] text-accent">not posted</span>}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex -space-x-1.5">
                  {l.users.slice(0, 8).map((u) => (
                    <span key={u.id} className={cx("rounded-full ring-2 ring-paper", !posted.has(u.id) && "opacity-30 grayscale")}>
                      <Avatar name={u.name} size={22} />
                    </span>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-ink-4">{posted.size}/{l.users.length} posted</span>
              </div>
              <div className="mt-4">
                {myStandup ? (
                  <div className="space-y-2.5 text-[13px]">
                    {myStandup.today && <div><p className="eyebrow">today</p><p className="mt-0.5 whitespace-pre-line text-ink-2">{myStandup.today}</p></div>}
                    {myStandup.blockers && <div><p className="eyebrow !text-bad-light">blocked on</p><p className="mt-0.5 whitespace-pre-line text-ink-2">{myStandup.blockers}</p></div>}
                    <Link href="/standup" className="mt-2 inline-flex font-mono text-[11px] text-ink-4 hover:text-accent">edit →</Link>
                  </div>
                ) : (
                  <StandupForm date={today} compact />
                )}
              </div>
            </section>
            <ShipLog entries={feed} />
          </aside>
        </div>
      </div>
    </div>
  );
}
