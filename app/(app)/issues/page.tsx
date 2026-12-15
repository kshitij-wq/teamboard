import Link from "next/link";
import { Plus } from "lucide-react";
import { Filters } from "@/components/filters";
import { IssueRow } from "@/components/issue-row";
import { PageHeader } from "@/components/page-header";
import { Empty, StatusDot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { STATUSES } from "@/lib/constants";
import { listIssues, lookups } from "@/lib/queries";

export const metadata = { title: "All tickets" };

export default async function IssuesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const me = await requireUser();
  const [l, issues] = await Promise.all([lookups(), listIssues(sp, me.id)]);
  const groups = STATUSES.map((s) => ({ ...s, items: issues.filter((i) => i.status === s.id) })).filter((g) => g.items.length);

  return (
    <div className="mx-auto max-w-[1240px] pb-16">
      <PageHeader title="All tickets" sub={<><span className="font-semibold text-ink-2 tabular-nums">{issues.length}</span> tickets{sp.q ? <> matching “{sp.q}”</> : null}</>}>
        <Link href="/issues/new" className="btn-primary h-9"><Plus size={16} strokeWidth={2.25} /> New ticket</Link>
      </PageHeader>
      <div className="px-8 pb-4">
        <Filters lookups={l} show={["project", "status", "assignee", "client", "env", "type", "priority"]} />
      </div>
      <div className="px-8">
        {groups.length === 0 ? (
          <Empty title="No tickets match">Try clearing a filter, or create the first ticket with <kbd className="kbd">C</kbd>.</Empty>
        ) : (
          <div className="card overflow-hidden">
            {groups.map((g) => (
              <div key={g.id}>
                <div className="sticky top-0 z-10 flex items-center gap-2 border-y border-line-soft bg-canvas/95 px-4 py-1.5 backdrop-blur first:border-t-0">
                  <StatusDot status={g.id} className="size-3" />
                  <span className="text-[12px] font-bold text-ink-2">{g.label}</span>
                  <span className="text-[12px] font-semibold text-ink-4 tabular-nums">{g.items.length}</span>
                </div>
                <div className="divide-y divide-line-soft">{g.items.map((i) => <IssueRow key={i.id} issue={i} />)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
