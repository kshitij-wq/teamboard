import Link from "next/link";
import type { IssueRow as Row } from "@/lib/queries";
import { Avatar, ClientChip, DueDate, EnvRail, PriorityIcon, StatusDot, TypeIcon } from "./ui";

export function IssueRow({ issue, showAssignee = true }: { issue: Row; showAssignee?: boolean }) {
  return (
    <Link
      href={`/issues/${issue.key}`}
      className="group grid grid-cols-[16px_14px_64px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 transition-colors duration-100 hover:bg-signal-wash"
    >
      <PriorityIcon priority={issue.priority} />
      <StatusDot status={issue.status} />
      <span className="text-[12px] tracking-[0.01em] font-medium text-ink-3 tabular-nums">{issue.key}</span>
      <span className="flex min-w-0 items-center gap-2">
        <TypeIcon type={issue.type} size={14} />
        <span className="truncate font-semibold text-ink group-hover:text-signal-dark">{issue.title}</span>
      </span>
      <span className="flex items-center gap-3">
        <span className="hidden md:inline-flex"><ClientChip name={issue.clientName} /></span>
        <span className="hidden w-[104px] lg:inline-flex"><EnvRail env={issue.environment} compact /></span>
        <span className="w-[76px] text-right"><DueDate due={issue.dueDate} status={issue.status} /></span>
        {showAssignee && <Avatar name={issue.assigneeName} size={22} />}
      </span>
    </Link>
  );
}
