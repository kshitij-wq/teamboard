import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { IssueDetail } from "@/components/issue-detail";
import { TypeIcon } from "@/components/ui";
import { getIssueByKey, getIssueTimeline, lookups } from "@/lib/queries";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }) {
  return { title: (await params).key.toUpperCase() };
}

export default async function IssuePage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const row = await getIssueByKey(key);
  if (!row) notFound();
  const [l, timeline] = await Promise.all([lookups(), getIssueTimeline(row.issue.id)]);
  return (
    <div className="mx-auto max-w-[1200px] px-8 pb-16 pt-6">
      <nav className="mb-4 flex items-center gap-1.5 text-[13px] font-semibold text-ink-3" aria-label="Breadcrumb">
        <Link href={`/board?project=${row.projectKey}`} className="hover:text-ink">{row.projectName}</Link>
        <ChevronRight size={14} className="text-ink-4" />
        <span className="inline-flex items-center gap-1.5 text-ink-2"><TypeIcon type={row.issue.type} size={14} /><span className="tabular-nums">{row.key}</span></span>
      </nav>
      <IssueDetail key={row.issue.updatedAt} issue={row.issue} lookups={l} timeline={timeline} meta={{ reporterName: row.reporterName, projectKey: row.projectKey }} />
    </div>
  );
}
