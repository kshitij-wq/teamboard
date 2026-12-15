"use client";
import { Plus } from "lucide-react";
import { openCapture } from "@/lib/celebrate";

/** Looks like an input; opens the quick add box. */
export function CaptureBar() {
  return (
    <button
      onClick={() => openCapture()}
      className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-paper/80 px-5 py-4 text-left shadow-card backdrop-blur transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-glow"
    >
      <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent"><Plus size={16} strokeWidth={2.5} /></span>
      <span className="min-w-0 flex-1 truncate text-[15px]">
        <span className="text-ink-2 group-hover:text-ink">Add a task</span>
        <span className="hidden text-ink-4 sm:inline">  ·  e.g. “Fix login page <span className="text-signal-light/80">@priya</span> <span className="text-accent/80">#acme</span> <span className="text-sun/80">due:friday</span>”</span>
      </span>
      <span className="text-[12px] text-ink-4">press</span>
      <kbd className="kbd">C</kbd>
    </button>
  );
}
