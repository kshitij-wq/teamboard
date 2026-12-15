import { Logo } from "./logo";

/* Sign-in showcase (decorative). Kept short enough to fit one screen without scrolling. */

function Connector({ delay }: { delay: string }) {
  return (
    <div className="relative mx-1 h-px border-t border-dashed border-white/15">
      <span className="tb-flow absolute -top-[3px] left-0 size-[5px] rounded-full bg-accent shadow-[0_0_10px_2px_rgb(255_108_64/0.7)]" style={{ animationDelay: delay }} />
    </div>
  );
}

function Step({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <p className="text-[13px] font-medium text-white/85">{title}</p>
      <p className="mt-0.5 text-[12px] text-white/40">{sub}</p>
    </div>
  );
}

export function AuthShowcase() {
  return (
    <section className="relative hidden h-dvh overflow-hidden bg-black text-white lg:flex lg:flex-col" aria-hidden>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_45%,black_15%,transparent_70%)]" />
      <div className="pointer-events-none absolute -right-48 -top-48 size-[560px] rounded-full bg-accent/15 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-56 left-1/4 size-[440px] rounded-full bg-violet/10 blur-[130px]" />

      <div className="relative flex h-full flex-col px-12 py-9 xl:px-16">
        <div className="flex items-center justify-between">
          <Logo dark />
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[12px] text-white/60">Internal</span>
        </div>

        <div className="mx-auto my-auto w-full max-w-lg">
          <p className="text-[13px] font-medium text-accent">For the CompUp team</p>
          <h1 className="display mt-3 text-[52px] leading-[0.98] 2xl:text-[60px]">
            Ship it. <span className="bg-gradient-to-r from-sun to-accent bg-clip-text pr-2 text-transparent">Track it.</span>
            <br />Skip the status meeting.
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/55">
            See who’s working on what, where it’s deployed and which client it’s for. Standup updates fill it in for you.
          </p>

          {/* how it works — generic, animated, no real or made-up data */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] px-5 pb-5 pt-6">
            <div className="grid grid-cols-[1fr_40px_1fr_40px_1fr] items-center">
              {/* 1 · voice */}
              <div className="grid h-[88px] place-items-center rounded-xl border border-white/[0.08] bg-black/30">
                <div className="flex h-10 items-center gap-[5px]">
                  {[0.5, 0.9, 0.6, 1, 0.7, 0.45].map((h, i) => (
                    <span key={i} className="tb-wave w-[5px] rounded-full bg-gradient-to-t from-accent to-sun" style={{ height: `${h * 100}%`, animationDelay: `${i * 0.12}s` }} />
                  ))}
                </div>
              </div>
              <Connector delay="0s" />
              {/* 2 · task card */}
              <div className="relative grid h-[88px] place-items-center overflow-hidden rounded-xl border border-white/[0.08] bg-black/30">
                <div className="absolute bottom-3 w-[92px] rounded-lg border border-white/[0.06] bg-white/[0.03] p-2 opacity-60">
                  <div className="h-1.5 w-12 rounded-full bg-white/15" />
                </div>
                <div className="tb-drop relative -mt-3 w-[92px] rounded-lg border border-white/15 bg-[#1B1B1F] p-2 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.8)]">
                  <div className="h-1.5 w-14 rounded-full bg-white/50" />
                  <div className="mt-1.5 h-1.5 w-9 rounded-full bg-white/20" />
                  <div className="mt-2 flex items-center gap-1">
                    <span className="h-2 w-5 rounded-sm bg-accent/60" />
                    <span className="h-2 w-3 rounded-sm bg-info-dot/50" />
                    <span className="ml-auto size-2.5 rounded-full bg-sun/80" />
                  </div>
                </div>
              </div>
              <Connector delay="1.6s" />
              {/* 3 · on its way to live */}
              <div className="grid h-[88px] place-items-center rounded-xl border border-white/[0.08] bg-black/30 px-4">
                <div className="relative w-full">
                  <div className="absolute inset-x-0 top-[4px] h-[2px] rounded-full bg-white/10" />
                  <div className="tb-fill absolute left-0 top-[4px] h-[2px] rounded-full bg-gradient-to-r from-ink-4 via-info-dot to-ok-dot" />
                  <ol className="relative flex justify-between">
                    {["bg-ink-4", "bg-info-dot", "bg-sun", "bg-ok-dot"].map((c, i) => (
                      <li key={i} className={`tb-stage size-2.5 rounded-full ${c}`} style={{ animationDelay: `${3.2 + i * 0.35}s` }} />
                    ))}
                  </ol>
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-[1fr_40px_1fr_40px_1fr] text-center">
              <Step title="Say it in standup" sub="Updates come in" />
              <span />
              <Step title="It becomes a task" sub="Lands on the board" />
              <span />
              <Step title="Track it to live" sub="Local → Live" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
