"use client";
import { openCapture } from "@/lib/celebrate";

/** Looks like a prompt; opens quick capture. */
export function CaptureBar() {
  return (
    <button
      onClick={() => openCapture()}
      className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-paper/80 px-5 py-4 text-left shadow-card backdrop-blur transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-glow"
    >
      <span className="font-mono text-[17px] text-accent">›</span>
      <span className="min-w-0 flex-1 truncate font-mono text-[14px] text-ink-4">
        <span className="text-ink-3 group-hover:text-ink-2">what are you shipping?</span>
        <span className="hidden sm:inline">
          {"   "}<span className="text-ok-dot/70">feat:</span> payroll export <span className="text-signal-light/70">@priya</span> <span className="text-accent/70">#acme</span> <span className="text-info-dot/70">~dev</span> <span className="text-sun/70">due:fri</span>
        </span>
      </span>
      <kbd className="kbd">C</kbd>
      <kbd className="kbd">⌘K</kbd>
    </button>
  );
}
