"use client";
import { useActionState, useRef, useEffect } from "react";
import type { FormState } from "@/app/actions";

export function MiniForm({
  action, children, submit, className,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: string;
  className?: string;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={run} className={className}>
      <div className="flex flex-wrap items-end gap-2">
        {children}
        <button className="btn-primary h-9" disabled={pending}>{pending ? "…" : submit}</button>
      </div>
      {state?.error && <p role="alert" className="mt-2 text-[13px] font-semibold text-bad">{state.error}</p>}
      {state?.ok && <p className="mt-2 text-[13px] font-semibold text-ok">{state.ok}</p>}
    </form>
  );
}
