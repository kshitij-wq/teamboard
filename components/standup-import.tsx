"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Sparkles, Trash2, Check, Plus, ArrowRight } from "lucide-react";
import { applyStandupAction, extractStandupAction } from "@/app/actions";
import { ENVIRONMENTS, STATUSES, label } from "@/lib/constants";
import type { StandupPayload } from "@/lib/standup";
import type { ApplyResult } from "@/lib/standup";
import { Avatar, cx } from "./ui";

export function StandupImport({ date, users, aiReady }: { date: string; users: { name: string; email: string }[]; aiReady: boolean }) {
  const [open, setOpen] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [title, setTitle] = useState("Daily standup");
  const [draft, setDraft] = useState<StandupPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApplyResult | null>(null);
  const [pending, start] = useTransition();
  const nameOf = (email: string) => users.find((u) => u.email.toLowerCase() === email.toLowerCase())?.name ?? email;

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn-outline h-9">
        <Sparkles size={15} strokeWidth={2} className="text-[#5B3FD9]" /> Import from meeting
      </button>
    );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-deep/30 backdrop-blur-[2px]" onClick={() => !pending && setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import standup from meeting"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[640px] flex-col overscroll-contain bg-paper shadow-z24 animate-[slidein_220ms_cubic-bezier(0.2,0,0,1)]"
      >
        <header className="flex items-start justify-between border-b border-line-soft px-6 py-5">
          <div>
            <h2 className="flex items-center gap-2 text-[18px] font-bold text-ink">
              <Sparkles size={18} className="text-[#5B3FD9]" /> Import from meeting
            </h2>
            <p className="mt-1 text-[13px] text-ink-3">Paste the standup transcript or notes. Claude matches people and tickets. Nothing is saved until you review it.</p>
          </div>
          <button onClick={() => setOpen(false)} className="btn-ghost h-8 px-2 text-[13px]">Close</button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {result ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-ok-soft p-4 text-ok">
                <p className="flex items-center gap-2 font-bold"><Check size={18} strokeWidth={2.5} /> Standup applied</p>
                <p className="mt-1 text-[13px]">{result.standups} updates posted · {result.updated.length} tickets updated · {result.created.length} tickets created</p>
              </div>
              {[["Updated", result.updated], ["Created", result.created]].map(([t, keys]) =>
                (keys as string[]).length ? (
                  <div key={t as string}>
                    <p className="eyebrow mb-1.5">{t as string}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(keys as string[]).map((k) => (
                        <Link key={k} href={`/issues/${k}`} className="rounded-md bg-hover px-2 py-1 text-[12px] tracking-[0.01em] font-semibold text-ink-2 hover:text-signal">{k}</Link>
                      ))}
                    </div>
                  </div>
                ) : null,
              )}
              {result.skipped.length > 0 && <p className="text-[13px] text-warn">Skipped: {result.skipped.join(", ")}</p>}
            </div>
          ) : !draft ? (
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink-2">Meeting</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="field" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink-2">Transcript or notes</span>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  rows={16}
                  placeholder={"Priya: Yesterday I finished the payroll export, it's on demo now for Acme. Today I'm starting the leave balance widget…\nRahul: Still stuck on the SSO callback, need staging creds from DevOps…"}
                  className="field resize-y text-[12.5px] tracking-[0.01em] leading-relaxed"
                />
              </label>
              {!aiReady && (
                <p className="rounded-lg bg-warn-soft px-3 py-2 text-[13px] font-semibold text-warn">
                  Set <code>ANTHROPIC_API_KEY</code> on the server to enable this.
                </p>
              )}
              {error && <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 text-[13px] font-semibold text-bad">{error}</p>}
            </div>
          ) : (
            <div className="space-y-4">
              {draft.people.length === 0 && <p className="text-ink-3">Claude couldn’t match anyone on the team in that transcript.</p>}
              {draft.people.map((p, pi) => (
                <div key={pi} className="card p-4">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={nameOf(p.email)} size={26} />
                    <p className="font-bold text-ink">{nameOf(p.email)}</p>
                    <button
                      onClick={() => setDraft({ ...draft, people: draft.people.filter((_, i) => i !== pi) })}
                      className="ml-auto grid size-8 place-items-center rounded-lg text-ink-4 hover:bg-bad-soft hover:text-bad"
                      aria-label={`Remove ${nameOf(p.email)}`}
                    ><Trash2 size={15} /></button>
                  </div>
                  <dl className="mt-3 grid gap-2 text-[13px]">
                    {(["yesterday", "today", "blockers"] as const).map((k) =>
                      p[k] ? (
                        <div key={k} className="grid grid-cols-[84px_1fr] gap-2">
                          <dt className={cx("font-semibold", k === "blockers" ? "text-bad" : "text-ink-3")}>{k === "yesterday" ? "Done" : k === "today" ? "Today" : "Blocked"}</dt>
                          <dd className="text-ink-2">{p[k]}</dd>
                        </div>
                      ) : null,
                    )}
                  </dl>
                  {p.items.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-line-soft pt-3">
                      {p.items.map((it, ii) => (
                        <li key={ii} className="flex items-start gap-2 text-[13px]">
                          {it.issueKey ? (
                            <span className="mt-px rounded bg-signal-soft px-1.5 text-[11.5px] tracking-[0.01em] font-semibold text-signal-dark">{it.issueKey}</span>
                          ) : (
                            <span className="mt-px inline-flex items-center gap-0.5 rounded bg-ok-soft px-1.5 text-[11.5px] font-bold text-ok"><Plus size={11} strokeWidth={3} />New</span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="font-semibold text-ink">{it.title}</span>
                            <span className="block text-ink-3">
                              {[it.status && `→ ${label(STATUSES, it.status)}`, it.environment && `on ${label(ENVIRONMENTS, it.environment)}`, it.clientName, it.dueDate && `due ${it.dueDate}`]
                                .filter(Boolean).join(" · ")}
                            </span>
                          </span>
                          <button
                            onClick={() => setDraft({ ...draft, people: draft.people.map((x, i) => (i === pi ? { ...x, items: x.items.filter((_, j) => j !== ii) } : x)) })}
                            className="grid size-7 place-items-center rounded text-ink-4 hover:text-bad"
                            aria-label="Drop this item"
                          ><Trash2 size={13} /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {error && <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 text-[13px] font-semibold text-bad">{error}</p>}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-line-soft px-6 py-4">
          {result ? (
            <button className="btn-primary" onClick={() => { setOpen(false); setResult(null); setDraft(null); setTranscript(""); }}>Done</button>
          ) : draft ? (
            <>
              <button className="btn-ghost" onClick={() => setDraft(null)} disabled={pending}>Back</button>
              <button
                className="btn-primary"
                disabled={pending}
                onClick={() => start(async () => {
                  setError(null);
                  const r = await applyStandupAction(draft, date);
                  if (r.error) setError(r.error); else setResult(r.result!);
                })}
              >{pending ? "Applying…" : <>Apply to board <ArrowRight size={15} /></>}</button>
            </>
          ) : (
            <button
              className="btn-primary"
              disabled={pending || !aiReady || transcript.trim().length < 20}
              onClick={() => start(async () => {
                setError(null);
                const r = await extractStandupAction(transcript, date, title);
                if ("error" in r) setError(r.error ?? "Something went wrong"); else setDraft(r.payload);
              })}
            >{pending ? "Reading transcript…" : <><Sparkles size={15} /> Extract updates</>}</button>
          )}
        </footer>
      </div>
    </div>
  );
}
