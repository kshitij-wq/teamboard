import Link from "next/link";
import { Board } from "@/components/board";
import { Filters } from "@/components/filters";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { listIssues, lookups } from "@/lib/queries";

export const metadata = { title: "Board" };

type SP = Promise<Record<string, string | undefined>>;

export default async function BoardPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await requireUser();
  const [l, issues] = await Promise.all([lookups(), listIssues(sp, me.id)]);
  const project = l.projects.find((p) => p.key === sp.project);
  const showBacklog = sp.backlog === "1";
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => k !== "backlog" && v) as [string, string][]);
  if (!showBacklog) qs.set("backlog", "1");
  return (
    <div className="flex h-dvh flex-col">
      <PageHeader title={project ? project.name : "Board"} sub={project?.description || <>Drag to move · <kbd className="kbd">C</kbd> to capture · drop on Done for a little celebration</>}>
        <Link href={`/board?${qs}`} className="btn-outline btn-sm">{showBacklog ? "Hide backlog" : "Show backlog"}</Link>
      </PageHeader>
      <div className="px-8 pb-4">
        <Filters lookups={l} show={["project", "assignee", "client", "env", "type", "priority"]} />
      </div>
      <div className="min-h-0 flex-1">
        <Board issues={issues} showBacklog={showBacklog} />
      </div>
    </div>
  );
}
