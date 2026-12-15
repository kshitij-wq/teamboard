"use client";
import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";

type Field = { name: string; label: string; type?: string; autoComplete?: string; placeholder?: string; optional?: boolean };

export function AuthForm({
  action, fields, submit, footer,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  footer: { text: string; href: string; link: string };
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className="space-y-4">
      {fields.map((f) => (
        <label key={f.name} className="block">
          <span className="mb-1.5 flex justify-between text-[13px] font-semibold text-ink-2">
            {f.label}
            {f.optional && <span className="font-normal text-ink-4">Optional</span>}
          </span>
          <input name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} placeholder={f.placeholder} required={!f.optional} className="field h-10" />
        </label>
      ))}
      {state?.error && <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 text-[13px] font-semibold text-bad">{state.error}</p>}
      <button className="btn-primary h-10 w-full" disabled={pending}>{pending ? "One moment…" : submit}</button>
      <p className="pt-2 text-center text-[13px] text-ink-3">
        {footer.text}{" "}
        <Link href={footer.href} className="font-semibold text-signal hover:text-signal-dark">{footer.link}</Link>
      </p>
    </form>
  );
}
