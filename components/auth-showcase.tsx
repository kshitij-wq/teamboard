import { Sparkles, GitBranch, Building2 } from "lucide-react";
import { Logo } from "./logo";

/* Static product showcase for the sign-in screen: deploy pipeline + live standup feed. Decorative only. */

const STAGES = [
  { id: "local", label: "Local", dot: "bg-ink-4", ring: "ring-ink-4/30", text: "text-white/60" },
  { id: "dev", label: "Dev", dot: "bg-info-dot", ring: "ring-info-dot/30", text: "text-info-soft" },
  { id: "demo", label: "Demo", dot: "bg-amber", ring: "ring-amber/30", text: "text-warn-soft" },
  { id: "prod", label: "Prod", dot: "bg-ok-dot", ring: "ring-ok-dot/30", text: "text-ok-soft" },
];

const FEED = [
  { t: "10:02", who: "priya", body: <>moved <K>CMP-14</K> to <E c="text-amber">demo</E></>, tag: "Acme Corp" },
  { t: "10:03", who: "rahul", body: <>blocked on <span className="text-bad-light">okta staging creds</span></>, tag: null },
  { t: "10:04", who: "ana", body: <>picked up <K>CMP-21</K> salary bands</>, tag: "Generic" },
  { t: "10:05", who: "kiran", body: <>shipped <K>HRX-7</K> to <E c="text-ok-dot">prod</E></>, tag: "Northwind" },
];

function K({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-signal/20 px-1 text-signal-pale">{children}</span>;
}
function E({ children, c }: { children: React.ReactNode; c: string }) {
  return <span className={c}>{children}</span>;
}

export function AuthShowcase() {
  return (
    <section className="relative hidden overflow-hidden bg-navy-deep text-white lg:flex lg:flex-col" aria-hidden>
      {/* backdrop: dot grid, blue glow, faint horizon line */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_60%_40%,black_20%,transparent_75%)]" />
      <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full bg-signal/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 size-[520px] rounded-full bg-navy-light/40 blur-[110px]" />

      <div className="relative flex flex-1 flex-col p-12 xl:p-16">
        <div className="flex items-center justify-between">
          <Logo dark />
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-white/60">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok-dot opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-ok-dot" />
            </span>
            internal · engineering
          </span>
        </div>

        <div className="mx-auto mt-auto flex w-full max-w-xl flex-col 2xl:max-w-2xl">
        <div className="pt-16">
          <p className="font-mono type-caption uppercase tracking-[0.18em] text-signal-light">// standup → tickets → prod</p>
          <h1 className="mt-4 type-h2 leading-[1.05] tracking-[-0.03em]">
            Ship it. <span className="bg-gradient-to-r from-signal-light to-signal-pale bg-clip-text text-transparent">Track it.</span>
            <br />Skip the status meeting.
          </h1>
          <p className="mt-5 max-w-md type-body2 leading-relaxed text-white/60">
            Who’s on what, which environment it’s on, which client it’s for. Claude fills it in from standup, so you don’t have to.
          </p>
        </div>

        {/* deploy pipeline */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between font-mono type-caption text-white/50">
            <span className="flex items-center gap-2"><GitBranch size={13} /> CMP-14 · payroll-export</span>
            <span className="flex items-center gap-1.5 text-white/70"><Building2 size={12} /> Acme Corp</span>
          </div>
          <div className="relative mt-5 px-2">
            <div className="absolute left-2 right-2 top-[7px] h-[2px] rounded-full bg-white/10" />
            <div className="absolute left-2 top-[7px] h-[2px] w-[66%] rounded-full bg-gradient-to-r from-ink-4 via-info-dot to-amber" />
            <span className="tb-travel absolute top-[3px] size-2.5 rounded-full bg-white shadow-[0_0_12px_3px_rgb(113_163_255/0.8)]" />
            <ol className="relative flex justify-between">
              {STAGES.map((s, i) => (
                <li key={s.id} className="flex flex-col items-center gap-2">
                  <span className={`size-4 rounded-full ring-4 ${s.ring} ${i <= 2 ? s.dot : "bg-navy-mid border border-white/20"}`} />
                  <span className={`font-mono type-caption ${i <= 2 ? s.text : "text-white/35"}`}>{s.label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* standup feed */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[rgb(0_0_0/0.25)] backdrop-blur-sm">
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
                {f.tag && <span className="hidden shrink-0 text-white/35 xl:inline">#{f.tag.toLowerCase().replace(/\s+/g, "-")}</span>}
              </li>
            ))}
            <li className="tb-line flex items-center gap-3 text-white/40" style={{ animationDelay: "2200ms" }}>
              <span className="tabular-nums">10:06</span>
              <span>claude: 4 tickets updated</span>
              <span className="tb-caret inline-block h-3.5 w-[7px] bg-signal-light" />
            </li>
          </ul>
        </div>

        <div className="mb-auto mt-8 flex items-center gap-5 font-mono type-caption text-white/40">
          <span><kbd className="rounded border border-white/15 px-1.5 text-white/60">C</kbd> new ticket</span>
          <span><kbd className="rounded border border-white/15 px-1.5 text-white/60">B</kbd> board</span>
          <span><kbd className="rounded border border-white/15 px-1.5 text-white/60">/</kbd> search</span>
        </div>
        </div>
      </div>
    </section>
  );
}
