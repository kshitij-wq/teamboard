import { Sparkles, GitBranch, Building2, Atom, Terminal } from "lucide-react";
import { Logo } from "./logo";

/* Static product showcase for the sign-in screen (decorative). Tuned to the team's stack: React web + Python api. */

const STAGES = ["Local", "Dev", "Demo", "Prod"];
const STAGE_DOT = ["bg-ink-4", "bg-info-dot", "bg-amber", "bg-ok-dot"];
const STAGE_RING = ["ring-ink-4/25", "ring-info-dot/25", "ring-amber/25", "ring-ok-dot/25"];
const STAGE_TEXT = ["text-white/60", "text-info-soft", "text-warn-soft", "text-ok-soft"];

function Track({ at, travel }: { at: number; travel?: boolean }) {
  const pct = (at / (STAGES.length - 1)) * 100;
  return (
    <div className="relative flex-1 px-1.5">
      <div className="absolute inset-x-1.5 top-[5px] h-[2px] rounded-full bg-white/10" />
      <div
        className="absolute left-1.5 top-[5px] h-[2px] rounded-full bg-gradient-to-r from-ink-4 via-info-dot to-amber"
        style={{ width: `calc(${pct}% - 0.75rem * ${pct / 100})`, ...(at === 3 ? { backgroundImage: "linear-gradient(90deg,var(--color-ink-4),var(--color-info-dot),var(--color-amber),var(--color-ok-dot))" } : {}) }}
      />
      {travel && <span className="tb-travel absolute top-[1px] size-2.5 rounded-full bg-white shadow-[0_0_12px_3px_rgb(113_163_255/0.8)]" style={{ ["--tb-to" as string]: `${pct}%` }} />}
      <ol className="relative flex justify-between">
        {STAGES.map((s, i) => (
          <li key={s} className="flex flex-col items-center">
            <span className={`size-3 rounded-full ring-4 ${STAGE_RING[i]} ${i <= at ? STAGE_DOT[i] : "border border-white/20 bg-black"}`} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function File({ name }: { name: string }) {
  const py = name.endsWith(".py");
  return <span className={`rounded px-1 ${py ? "bg-warn-dot/15 text-warn-dot" : "bg-info-dot/15 text-info-soft"}`}>{name}</span>;
}
function K({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-signal/20 px-1 text-signal-pale">{children}</span>;
}

const FEED: { t: string; who: string; body: React.ReactNode; tag?: string }[] = [
  { t: "10:02", who: "priya", body: <><File name="PayrollTable.tsx" /> → <span className="text-amber">demo</span></>, tag: "acme-corp" },
  { t: "10:03", who: "rahul", body: <><span className="text-bad-light">blocked</span> · okta callback in <File name="sso.py" /></> },
  { t: "10:04", who: "ana", body: <>picked up <K>CMP-21</K> · <File name="salary_bands.py" /></>, tag: "generic" },
  { t: "10:05", who: "kiran", body: <>pytest <span className="text-ok-dot">142 passed</span> · <K>HRX-7</K> → <span className="text-ok-dot">prod</span></>, tag: "northwind" },
];

export function AuthShowcase() {
  return (
    <section className="relative hidden overflow-hidden bg-black text-white lg:flex lg:flex-col" aria-hidden>
      {/* backdrop: dot grid + two restrained glows on pure black */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_55%_45%,black_15%,transparent_70%)]" />
      <div className="pointer-events-none absolute -right-48 -top-48 size-[620px] rounded-full bg-signal/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-56 left-1/4 size-[480px] rounded-full bg-violet/10 blur-[130px]" />

      <div className="relative flex flex-1 flex-col p-12 xl:p-16">
        <div className="flex items-center justify-between">
          <Logo dark />
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-white/60">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok-dot opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-ok-dot" />
            </span>
            internal · engineering
          </span>
        </div>

        <div className="mx-auto my-auto flex w-full max-w-xl flex-col py-12 2xl:max-w-2xl">
          <p className="font-mono type-caption uppercase tracking-[0.18em] text-signal-light">
            // react + python · standup → prod
          </p>
          <h1 className="mt-4 type-h2 leading-[1.05] tracking-[-0.03em]">
            Ship it. <span className="bg-gradient-to-r from-signal-light to-signal-pale bg-clip-text text-transparent">Track it.</span>
            <br />Skip the status meeting.
          </h1>
          <p className="mt-5 max-w-md type-body2 leading-relaxed text-white/55">
            Every ticket, front end and back end: who’s on it, which environment it’s on, which client it’s for. Claude fills it in from standup.
          </p>

          {/* one ticket, two services */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between font-mono type-caption text-white/50">
              <span className="flex items-center gap-2"><GitBranch size={13} /> CMP-14 · payroll-export</span>
              <span className="flex items-center gap-1.5 text-white/70"><Building2 size={12} /> Acme Corp</span>
            </div>
            <div className="mt-4 grid grid-cols-[112px_1fr] items-center gap-x-4 gap-y-4 font-mono type-caption">
              <span />
              <div className="flex justify-between px-0.5 text-white/40">
                {STAGES.map((s, i) => <span key={s} className={i === 0 ? "-ml-1" : i === 3 ? "-mr-1" : ""}>{s}</span>)}
              </div>
              <span className="flex items-center gap-2 text-white/80"><Atom size={14} className="text-info-dot" /> web <span className="text-white/35">react</span></span>
              <Track at={2} travel />
              <span className="flex items-center gap-2 text-white/80"><Terminal size={14} className="text-warn-dot" /> api <span className="text-white/35">python</span></span>
              <Track at={3} />
            </div>
          </div>

          {/* standup feed */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
              <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-white/15" /><i className="size-2.5 rounded-full bg-white/15" /><i className="size-2.5 rounded-full bg-white/15" /></span>
              <span className="ml-2 flex items-center gap-1.5 font-mono type-caption text-white/50">
                <Sparkles size={12} className="text-violet" /> daily-standup.live
              </span>
            </div>
            <ul className="space-y-2 px-4 py-3.5 font-mono text-[12.5px] leading-relaxed">
              {FEED.map((f, i) => (
                <li key={i} className="tb-line flex items-baseline gap-3" style={{ animationDelay: `${300 + i * 450}ms` }}>
                  <span className="text-white/30 tabular-nums">{f.t}</span>
                  <span className="w-12 shrink-0 text-violet">{f.who}</span>
                  <span className="min-w-0 flex-1 truncate text-white/80">{f.body}</span>
                  {f.tag && <span className="hidden shrink-0 text-white/30 xl:inline">#{f.tag}</span>}
                </li>
              ))}
              <li className="tb-line flex items-center gap-3 text-white/40" style={{ animationDelay: "2200ms" }}>
                <span className="tabular-nums">10:06</span>
                <span>claude: 4 tickets updated</span>
                <span className="tb-caret inline-block h-3.5 w-[7px] bg-signal-light" />
              </li>
            </ul>
          </div>
        </div>

        <div className="flex items-center gap-5 font-mono type-caption text-white/40">
          <span><kbd className="rounded border border-white/15 px-1.5 text-white/60">C</kbd> new ticket</span>
          <span><kbd className="rounded border border-white/15 px-1.5 text-white/60">B</kbd> board</span>
          <span><kbd className="rounded border border-white/15 px-1.5 text-white/60">/</kbd> search</span>
        </div>
      </div>
    </section>
  );
}
