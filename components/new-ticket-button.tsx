"use client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { openCapture } from "@/lib/celebrate";

export function NewTicketButton() {
  return (
    <span className="flex items-center gap-2">
      <Link href="/issues/new" className="btn-ghost h-9 text-[13px]">Full form</Link>
      <button onClick={() => openCapture()} className="btn-primary h-9">
        <Plus size={16} strokeWidth={2.25} /> New task <kbd className="ml-1 rounded bg-black/15 px-1.5 text-[11px] font-semibold">C</kbd>
      </button>
    </span>
  );
}
