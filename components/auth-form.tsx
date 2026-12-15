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
          <span className="mb-1.5 flex justify-between type-subtitle2 text-ink-2">
            {f.label}
            {f.optional && <span className="font-normal text-ink-4">Optional</span>}
          </span>
          <input
            name={f.name}
            type={f.type ?? "text"}
            autoComplete={f.autoComplete}
            placeholder={f.placeholder}
            required={!f.optional}
            defaultValue={f.type === "password" ? undefined : state?.values?.[f.name]}
            // re-mount with the echoed value after each submit (React resets forms after an action)
            key={f.type === "password" ? undefined : `${f.name}:${state?.values?.[f.name] ?? ""}`}
            autoFocus={f.type === "password" && !!state?.error && !!state?.values?.email}
            className="field h-10"
          />
        </label>
      ))}
      {state?.error && <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 type-subtitle2 text-bad">{state.error}</p>}
      <button className="btn-primary h-10 w-full" disabled={pending}>{pending ? (submit === "Sign in" ? "Signing in…" : "Creating account…") : submit}</button>
      <p className="pt-2 text-center type-body3 text-ink-3">
        {footer.text}{" "}
        <Link href={footer.href} className="font-semibold text-signal hover:text-signal-dark">{footer.link}</Link>
      </p>
    </form>
  );
}
