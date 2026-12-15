import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StandupForm } from "@/components/standup-form";
import { StandupImport } from "@/components/standup-import";
import { Avatar, cx, EnvRail, SourceBadge, StatusDot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/constants";
import { issuesForUsers, lookups, standupsFor } from "@/lib/queries";
import { aiConfigured } from "@/lib/standup";

export const metadata = { title: "Standup" };

const shift = (d: string, n: number) => {
  const x = new Date(d + "T12:00:00");
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
};

export default async function StandupPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const me = await requireUser();
  const sp = await searchParams;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(sp.date ?? "") ? sp.date! : todayISO();
  const isToday = date === todayISO();
  const [l, entries] = await Promise.all([lookups(), standupsFor(date)]);
  const work = await issuesForUsers(l.users.map((u) => u.id));
  const mine = entries.find((e) => e.s.userId === me.id)?.s;
  const posted = new Set(entries.map((e) => e.s.userId));
  const blockers = entries.filter((e) => e.s.blockers.trim());
  const team = [...l.users].sort((a, b) => Number(posted.has(b.id)) - Number(posted.has(a.id)) || a.name.localeCompare(b.name));
  const pretty = new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="mx-auto max-w-[1240px] pb-16">
      <PageHeader
        title="Standup"
        sub={<><span className="font-semibold text-ink-2 tabular-nums">{posted.size}/{l.users.length}</span> posted for {isToday ? "today" : pretty}{blockers.length > 0 && <> · <span className="font-semibold text-bad">{blockers.length} blocked</span></>}</>}
      >
        <div className="flex items-center rounded-lg bg-paper shadow-card">
          <Link href={`/standup?date=${shift(date, -1)}`} className="grid size-9 place-items-center text-ink-3 hover:text-ink" aria-label="Previous day"><ChevronLeft size={16} /></Link>
          <span className="min-w-36 text-center text-[13px] font-semibold text-ink-2 tabular-nums">{isToday ? "Today" : pretty}</span>
          <Link href={`/standup?date=${shift(date, 1)}`} className="grid size-9 place-items-center text-ink-3 hover:text-ink" aria-label="Next day"><ChevronRight size={16} /></Link>
        </div>
        <StandupImport date={date} users={l.users} aiReady={aiConfigured()} />
      </PageHeader>

      <div className="grid gap-6 px-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="card h-fit p-5 lg:sticky lg:top-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-ink">Your update</h2>
            {mine && <SourceBadge source={mine.source} />}
          </div>
          {mine && mine.source !== "web" && (
            <p className="mb-3 rounded-lg bg-[#F3EEFF] px-3 py-2 text-[12.5px] text-[#4A33B8]">
              Filled in from {mine.meetingTitle ?? "the standup meeting"}. Edit anything that’s off.
            </p>
          )}
          <StandupForm key={mine?.updatedAt ?? date} date={date} initial={mine} />
        </section>

        <section className="space-y-3">
          {blockers.length > 0 && (
            <div className="rounded-xl bg-bad-soft p-4">
              <p className="text-[13px] font-bold text-bad">Needs help</p>
              <ul className="mt-2 space-y-1.5">
                {blockers.map((b) => (
                  <li key={b.s.id} className="flex gap-2 text-[13px] text-[#7A1020]">
                    <span className="font-bold">{b.userName}:</span><span>{b.s.blockers}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {team.map((u) => {
            const e = entries.find((x) => x.s.userId === u.id)?.s;
            const theirs = work.filter((w) => w.assigneeId === u.id && w.status !== "todo").slice(0, 4);
            return (
              <article key={u.id} className={cx("card p-4", !e && "bg-paper/60 shadow-none ring-1 ring-line-soft")}>
                <header className="flex items-center gap-3">
                  <Avatar name={u.name} size={32} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="font-bold text-ink">{u.name}{u.id === me.id && <span className="ml-1.5 text-[12px] font-semibold text-ink-4">you</span>}</p>
                    <p className="text-[12px] text-ink-3">{u.title || u.email}</p>
                  </div>
                  {e ? <SourceBadge source={e.source} /> : <span className="text-[12px] font-semibold text-ink-4">No update yet</span>}
                </header>
                {e && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div><p className="eyebrow">Since last standup</p><p className="mt-1 whitespace-pre-line text-[13.5px] text-ink-2">{e.yesterday || "—"}</p></div>
                    <div><p className="eyebrow">Today</p><p className="mt-1 whitespace-pre-line text-[13.5px] text-ink-2">{e.today || "—"}</p></div>
                  </div>
                )}
                {theirs.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-1 border-t border-line-soft pt-3">
                    {theirs.map((w) => (
                      <li key={w.id}>
                        <Link href={`/issues/${w.key}`} className="-mx-2 flex items-center gap-2.5 rounded-md px-2 py-1 text-[13px] hover:bg-hover">
                          <StatusDot status={w.status} className="size-3" />
                          <span className="text-[11.5px] tracking-[0.01em] text-ink-3">{w.key}</span>
                          <span className="min-w-0 flex-1 truncate font-semibold text-ink-2">{w.title}</span>
                          <EnvRail env={w.environment} compact />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
