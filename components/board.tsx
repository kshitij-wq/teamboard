"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { moveIssue } from "@/app/actions";
import { celebrate, openCapture } from "@/lib/celebrate";
import { STATUSES } from "@/lib/constants";
import type { IssueRow } from "@/lib/queries";
import { Avatar, ClientChip, DueDate, EnvRail, PriorityIcon, StatusDot, TypeIcon, cx } from "./ui";

const COLUMNS = STATUSES.filter((s) => s.id !== "backlog");

function Card({ issue, overlay }: { issue: IssueRow; overlay?: boolean }) {
  const done = issue.status === "done";
  return (
    <div className={cx("group/card rounded-xl bg-paper p-3 shadow-card transition-[box-shadow,transform] duration-150",
      overlay ? "rotate-[1.2deg] scale-[1.02] shadow-pop ring-1 ring-accent/40" : "hover:shadow-card-hover")}>
      <div className="flex items-center gap-2">
        <TypeIcon type={issue.type} size={13} />
        <span className={cx("font-mono text-[11px]", done ? "text-ink-4 line-through" : "text-ink-4")}>{issue.key}</span>
        <span className="ml-auto opacity-80"><PriorityIcon priority={issue.priority} /></span>
      </div>
      <p className={cx("mt-2 line-clamp-3 text-[13.5px] font-medium leading-snug", done ? "text-ink-3" : "text-ink")}>{issue.title}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <ClientChip name={issue.clientName} />
        {issue.points != null && <span className="inline-flex h-5 items-center rounded-md bg-white/[0.04] px-1.5 font-mono text-[11px] text-ink-3" title="Story points">{issue.points}pt</span>}
      </div>
      <div className="mt-3 flex items-center gap-2 border-t border-line-soft pt-2.5">
        <EnvRail env={issue.environment} compact />
        <span className="ml-auto flex items-center gap-2">
          <DueDate due={issue.dueDate} status={issue.status} />
          <Avatar name={issue.assigneeName} size={20} />
        </span>
      </div>
    </div>
  );
}

function DraggableCard({ issue }: { issue: IssueRow }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: issue.id });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className={cx("touch-none outline-none", isDragging && "opacity-30")}>
      <Link href={`/issues/${issue.key}`} draggable={false} className="block rounded-xl focus-visible:outline-2">
        <Card issue={issue} />
      </Link>
    </div>
  );
}

const PRESET: Record<string, string> = { backlog: ">backlog", todo: "", in_progress: ">doing", in_review: ">review", blocked: ">blocked", done: ">done" };

function Column({ id, label, items }: { id: string; label: string; items: IssueRow[] }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const points = items.reduce((n, i) => n + (i.points ?? 0), 0);
  return (
    <section className="flex w-[300px] shrink-0 flex-col">
      <header className="flex items-center gap-2 px-1.5 pb-3">
        <StatusDot status={id} />
        <h2 className="text-[13px] font-medium text-ink-2">{label}</h2>
        <span className="font-mono text-[11px] text-ink-4 tabular-nums">{items.length}{points > 0 && ` · ${points}pt`}</span>
        <button onClick={() => openCapture(PRESET[id] ?? "")} className="ml-auto grid size-7 place-items-center rounded-md text-ink-4 transition-colors hover:bg-hover hover:text-ink" aria-label={`New ticket in ${label}`}>
          <Plus size={15} strokeWidth={2} />
        </button>
      </header>
      <div
        ref={setNodeRef}
        className={cx(
          "flex min-h-48 flex-1 flex-col gap-2 rounded-2xl p-2 transition-[background-color,box-shadow] duration-150",
          isOver ? (id === "done" ? "bg-ok-soft ring-1 ring-ok-dot/50" : "bg-accent-soft ring-1 ring-accent/50") : "bg-well ring-1 ring-line-soft",
        )}
      >
        {items.map((i) => <DraggableCard key={i.id} issue={i} />)}
        {items.length === 0 && (
          <button onClick={() => openCapture(PRESET[id] ?? "")} className="rounded-xl border border-dashed border-line py-6 text-center font-mono text-[11px] text-ink-4 transition-colors hover:border-ink-4 hover:text-ink-3">
            drop here · or press C
          </button>
        )}
      </div>
    </section>
  );
}

export function Board({ issues, showBacklog }: { issues: IssueRow[]; showBacklog: boolean }) {
  const [items, setItems] = useState(issues);
  const [active, setActive] = useState<IssueRow | null>(null);
  const [, start] = useTransition();
  useEffect(() => setItems(issues), [issues]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const cols = showBacklog ? STATUSES : COLUMNS;

  function onDragEnd(e: DragEndEvent) {
    setActive(null);
    const id = Number(e.active.id);
    const to = e.over?.id as string | undefined;
    const issue = items.find((i) => i.id === id);
    if (!to || !issue || issue.status === to) return;
    const position = Date.now();
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: to, position } : i)));
    if (to === "done") {
      const r = (e.activatorEvent as PointerEvent | undefined);
      celebrate(r && "clientX" in r ? { x: (r.clientX + (e.delta?.x ?? 0)) / window.innerWidth, y: (r.clientY + (e.delta?.y ?? 0)) / window.innerHeight } : undefined);
    }
    start(async () => { await moveIssue(id, to, position); });
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setActive(items.find((i) => i.id === Number(e.active.id)) ?? null)}
      onDragCancel={() => setActive(null)}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto px-8 pb-10">
        {cols.map((c) => (
          <Column key={c.id} id={c.id} label={c.label} items={items.filter((i) => i.status === c.id).sort((a, b) => a.position - b.position)} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
        {active ? <Card issue={active} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
