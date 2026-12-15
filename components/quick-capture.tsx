"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowUpRight, CornerDownLeft, Sparkles } from "lucide-react";
import { quickCreate } from "@/app/actions";
import { parseQuick, type Chip, type QuickLookups } from "@/lib/quick-parse";
import { celebrate } from "@/lib/celebrate";
import { cx } from "./ui";

/* token colours — the input is syntax-highlighted like code */
function tokenClass(tok: string, first: boolean) {
  if (first && /^[a-z]+(\([^)]*\))?!?:$/i.test(tok)) return "text-ok-dot";
  if (tok.startsWith("@")) return "text-signal-light";
  if (tok.startsWith("#")) return "text-accent";
  if (tok.startsWith("~")) return "text-info-dot";
  if (/^!/.test(tok)) return "text-bad-light";
  if (tok.startsWith(">")) return "text-violet-ink";
  if (/^due:/i.test(tok)) return "text-sun";
  if (/^(\d{1,3}pts?|pts?:\d{1,3})$/i.test(tok)) return "text-ok-ink";
  if (/^\/[a-z]{2,6}$/i.test(tok)) return "text-ink-2 underline decoration-dotted underline-offset-4";
  return "text-ink";
}

function Highlighted({ value }: { value: string }) {
  const dash = value.indexOf(" -- ");
  const head = dash >= 0 ? value.slice(0, dash) : value;
  const tail = dash >= 0 ? value.slice(dash) : "";
  let seenWord = false;
  return (
    <>
      {head.split(/(\s+)/).map((part, i) => {
        if (!part || /^\s+$/.test(part)) return <span key={i}>{part}</span>;
        const cls = tokenClass(part, !seenWord);
        seenWord = true;
        return <span key={i} className={cls}>{part}</span>;
      })}
      {tail && <span className="text-ink-3">{tail}</span>}
    </>
  );
}

const CHIP_STYLE: Record<Chip["kind"], string> = {
  type: "text-ok-dot", assignee: "text-signal-light", client: "text-accent", env: "text-info-dot",
  priority: "text-bad-light", status: "text-violet-ink", due: "text-sun", points: "text-ok-ink", project: "text-ink-2",
};
const CHIP_KEY: Record<Chip["kind"], string> = {
  type: "type", assignee: "who", client: "client", env: "env", priority: "prio", status: "status", due: "due", points: "pts", project: "project",
};

type Suggestion = { insert: string; label: string; hint?: string };

export function QuickCapture({ lookups }: { lookups: QuickLookups }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [scroll, setScroll] = useState(0);
  const [caret, setCaret] = useState(0);
  const [sel, setSel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [made, setMade] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  const parsed = useMemo(() => parseQuick(value, lookups), [value, lookups]);
  const project = lookups.projects.find((p) => p.id === parsed.projectId) ?? lookups.projects[0];

  /* open/close: C or ⌘K anywhere, or openCapture(preset) from any component */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest("input,textarea,select,[contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key === "c")) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = (e: Event) => {
      const preset = (e as CustomEvent<{ preset?: string }>).detail?.preset ?? "";
      setValue(preset ? `${preset} ` : "");
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("tb:capture", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("tb:capture", onOpen); };
  }, []);

  useEffect(() => {
    if (open) requestAnimationFrame(() => { input.current?.focus(); const n = input.current?.value.length ?? 0; input.current?.setSelectionRange(n, n); });
    else { setError(null); setMade([]); }
  }, [open]);

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); } }, [toast]);

  /* autocomplete for the word under the caret */
  const word = useMemo(() => {
    const before = value.slice(0, caret);
    const m = before.match(/(\S+)$/);
    return m ? { text: m[1], start: caret - m[1].length } : null;
  }, [value, caret]);

  const suggestions: Suggestion[] = useMemo(() => {
    if (!word) return [];
    const w = word.text.toLowerCase();
    const q = w.slice(1);
    const f = (list: Suggestion[]) => list.filter((s) => s.insert.toLowerCase().startsWith(w) && s.insert.toLowerCase() !== w).slice(0, 6);
    if (w.startsWith("@")) return f([{ insert: "@me", label: "me", hint: "assign to yourself" }, ...lookups.users.map((u) => ({ insert: "@" + u.name.split(" ")[0].toLowerCase(), label: u.name, hint: u.email }))]);
    if (w.startsWith("#")) return f([{ insert: "#generic", label: "Generic", hint: "no specific client" }, ...lookups.clients.map((c) => ({ insert: "#" + c.name.toLowerCase().replace(/[^a-z0-9]+/g, ""), label: c.name }))]);
    if (w.startsWith("~")) return f([["local", "Local"], ["dev", "Dev"], ["demo", "Demo"], ["prod", "Production"]].map(([k, l]) => ({ insert: "~" + k, label: l, hint: "environment" })));
    if (w.startsWith(">")) return f([["todo", "To do"], ["doing", "In progress"], ["review", "In review"], ["blocked", "Blocked"], ["done", "Done"], ["backlog", "Backlog"]].map(([k, l]) => ({ insert: ">" + k, label: l, hint: "status" })));
    if (w.startsWith("!") && q) return f([["p0", "P0 · Urgent"], ["p1", "P1 · High"], ["p2", "P2 · Medium"], ["p3", "P3 · Low"], ["urgent", "P0 · Urgent"], ["high", "P1 · High"], ["med", "P2 · Medium"], ["low", "P3 · Low"]].map(([k, l]) => ({ insert: "!" + k, label: l, hint: "priority" })));
    if (w.startsWith("due:")) return f([["today", "Today"], ["tmr", "Tomorrow"], ["fri", "This Friday"], ["+1w", "In a week"]].map(([k, l]) => ({ insert: "due:" + k, label: l, hint: "deadline" })));
    if (w.startsWith("/")) return f(lookups.projects.map((p) => ({ insert: "/" + p.key.toLowerCase(), label: `${p.key} · ${p.name}`, hint: "project" })));
    return [];
  }, [word, lookups]);

  useEffect(() => setSel(0), [suggestions.length, word?.text]);

  const complete = useCallback((s: Suggestion) => {
    if (!word) return;
    const next = value.slice(0, word.start) + s.insert + " " + value.slice(caret).replace(/^\S*/, "").replace(/^\s+/, "");
    setValue(next);
    pendingCaret.current = word.start + s.insert.length + 1;
  }, [word, value, caret]);

  // place the caret in the same commit as the completed text, so fast typing never lands before it
  useLayoutEffect(() => {
    const pos = pendingCaret.current;
    if (pos == null || !input.current) return;
    pendingCaret.current = null;
    input.current.setSelectionRange(pos, pos);
    setCaret(pos);
    setScroll(input.current.scrollLeft);
  }, [value]);

  function submit(keepOpen: boolean, openAfter = false) {
    if (!parsed.title) { setError("Add a title, e.g. “fix: okta callback @rahul ~dev”"); return; }
    const { chips: _chips, ...fields } = parsed;
    void _chips;
    start(async () => {
      const r = await quickCreate(fields);
      if (r.error || !r.key) { setError(r.error ?? "Couldn’t create it"); return; }
      setError(null);
      if (fields.status === "done") celebrate();
      setMade((m) => [r.key!, ...m].slice(0, 5));
      setToast(r.key);
      if (openAfter) { setOpen(false); router.push(`/issues/${r.key}`); return; }
      if (keepOpen) { setValue(""); input.current?.focus(); } else setOpen(false);
    });
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (suggestions.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setSel((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length);
      return;
    }
    if (suggestions.length && (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey))) {
      e.preventDefault();
      complete(suggestions[sel]);
      return;
    }
    if (e.key === "Enter") { e.preventDefault(); submit(e.shiftKey, e.metaKey || e.ctrlKey); return; }
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
  }

  const sync = (el: HTMLInputElement) => { setCaret(el.selectionStart ?? el.value.length); setScroll(el.scrollLeft); };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[14vh] backdrop-blur-sm" onMouseDown={() => !pending && setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick capture"
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-[720px] overflow-hidden rounded-2xl bg-paper shadow-pop animate-[pop_160ms_cubic-bezier(0.2,0,0,1)]"
          >
            <div className="flex items-center justify-between border-b border-line-soft px-5 py-2.5 font-mono text-[11px] text-ink-4">
              <span>new task <span className="text-ink-3">→</span> <span className="text-ink-2">{project?.key ?? "—"}</span></span>
              {made.length > 0 && (
                <span className="flex items-center gap-1.5 text-ok-dot">
                  ✓ {made.map((k) => <Link key={k} href={`/issues/${k}`} onClick={() => setOpen(false)} className="hover:underline">{k}</Link>)}
                </span>
              )}
            </div>

            <div className="relative px-5 pt-4">
              <span className="pointer-events-none absolute left-5 top-[22px] font-mono text-[17px] text-accent">›</span>
              <div className="relative ml-6 h-9 overflow-hidden">
                <div aria-hidden className="pointer-events-none absolute inset-0 whitespace-pre font-mono text-[17px] leading-9" style={{ transform: `translateX(${-scroll}px)` }}>
                  {value ? <Highlighted value={value} /> : <span className="text-ink-4">fix: okta callback @rahul #globex ~dev !high due:fri</span>}
                </div>
                <input
                  ref={input}
                  value={value}
                  onChange={(e) => { setValue(e.target.value); sync(e.target); }}
                  onKeyDown={onKeyDown}
                  onKeyUp={(e) => sync(e.currentTarget)}
                  onClick={(e) => sync(e.currentTarget)}
                  onScroll={(e) => setScroll(e.currentTarget.scrollLeft)}
                  onSelect={(e) => sync(e.currentTarget)}
                  autoFocus
                  spellCheck={false}
                  autoComplete="off"
                  aria-label="Describe the task"
                  className="absolute inset-0 w-full bg-transparent font-mono text-[17px] leading-9 text-transparent caret-accent outline-none selection:bg-accent-soft selection:text-transparent"
                />
              </div>

              {suggestions.length > 0 && (
                <ul className="ml-6 mt-2 overflow-hidden rounded-xl border border-line bg-raised py-1" role="listbox">
                  {suggestions.map((s, i) => (
                    <li key={s.insert} role="option" aria-selected={i === sel}>
                      <button
                        onMouseDown={(e) => { e.preventDefault(); complete(s); }}
                        className={cx("flex w-full items-center gap-3 px-3 py-1.5 text-left", i === sel ? "bg-white/[0.06]" : "hover:bg-hover")}
                      >
                        <span className={cx("font-mono text-[13px]", tokenClass(s.insert, false))}>{s.insert}</span>
                        <span className="text-[13px] text-ink-2">{s.label}</span>
                        {s.hint && <span className="ml-auto truncate font-mono text-[11px] text-ink-4">{s.hint}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="ml-6 mt-3 flex min-h-7 flex-wrap items-center gap-1.5 pb-4">
                {parsed.title ? (
                  <span className="mr-1 max-w-full truncate text-[13px] font-medium text-ink">{parsed.title}</span>
                ) : (
                  <span className="text-[13px] text-ink-4">Type a title, then add details with the shorthand below.</span>
                )}
                {parsed.chips.map((c, i) => (
                  <span
                    key={i}
                    className={cx(
                      "inline-flex h-6 items-center gap-1.5 rounded-md border px-2 font-mono text-[11.5px]",
                      c.ok ? "border-line bg-white/[0.03]" : "border-bad/50 bg-bad-soft text-bad-light",
                    )}
                    title={c.ok ? undefined : "Not recognised — check the spelling"}
                  >
                    <span className="text-ink-4">{CHIP_KEY[c.kind]}</span>
                    <span className={c.ok ? CHIP_STYLE[c.kind] : ""}>{c.ok ? c.label : `${c.label}?`}</span>
                  </span>
                ))}
                {parsed.description && (
                  <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-line bg-white/[0.03] px-2 font-mono text-[11.5px]">
                    <span className="text-ink-4">desc</span><span className="max-w-48 truncate text-ink-2">{parsed.description}</span>
                  </span>
                )}
              </div>
              {error && <p role="alert" className="mb-3 ml-6 text-[13px] text-bad-light">{error}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-soft bg-well px-5 py-3 font-mono text-[11px] text-ink-4">
              <span><span className="text-signal-light">@who</span> <span className="text-accent">#client</span> <span className="text-info-dot">~env</span> <span className="text-bad-light">!p1</span> <span className="text-violet-ink">&gt;status</span> <span className="text-sun">due:fri</span> <span className="text-ok-ink">3pt</span> <span className="text-ink-3">-- notes</span></span>
              <span className="ml-auto flex items-center gap-3">
                <Link href="/issues/new" onClick={() => setOpen(false)} className="text-ink-3 underline decoration-dotted underline-offset-4 hover:text-ink">full form</Link>
                <span><kbd className="kbd">tab</kbd> complete</span>
                <span><kbd className="kbd">⇧↵</kbd> add another</span>
                <span className="flex items-center gap-1"><kbd className="kbd inline-flex items-center"><CornerDownLeft size={10} /></kbd> {pending ? "creating…" : "create"}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl bg-raised px-4 py-3 shadow-pop animate-[pop_160ms_cubic-bezier(0.2,0,0,1)]" role="status">
          <Sparkles size={15} className="text-accent" />
          <span className="text-[13px] text-ink-2"><span className="font-mono text-ink">{toast}</span> created</span>
          <Link href={`/issues/${toast}`} className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-accent-hover">
            open <ArrowUpRight size={13} />
          </Link>
        </div>
      )}
    </>
  );
}
