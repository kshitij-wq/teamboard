import { Logo } from "./logo";
import { Avatar } from "./ui";

/* Sign-in showcase (decorative). Kept short enough to fit one screen without scrolling. */

const STAGES = [
  { label: "Local", dot: "bg-ink-4" },
  { label: "Dev", dot: "bg-info-dot" },
  { label: "Demo", dot: "bg-sun" },
  { label: "Live", dot: "bg-ok-dot" },
];

const UPDATES = [
  { who: "Priya Nair", text: <>moved <b className="font-medium text-ink">Payroll export</b> to <span className="text-sun">Demo</span></>, when: "2m" },
  { who: "Rahul Mehta", text: <>is <span className="text-bad-light">blocked</span> on the Okta login fix</>, when: "5m" },
  { who: "Kiran Rao", text: <>finished <b className="font-medium text-ink">Payslip download</b> <span className="text-ok-dot">✓</span></>, when: "12m" },
];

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

          {/* one task on its way to customers */}
          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-white/85">Payroll export</span>
              <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[11.5px] font-medium text-accent-ink">Acme Corp</span>
            </div>
            <div className="relative mt-4 px-1">
              <div className="absolute inset-x-1 top-[5px] h-[2px] rounded-full bg-white/10" />
              <div className="absolute left-1 top-[5px] h-[2px] w-[66%] rounded-full bg-gradient-to-r from-ink-4 via-info-dot to-sun" />
              <span className="tb-travel absolute top-[1px] size-2.5 rounded-full bg-white shadow-[0_0_12px_3px_rgb(255_108_64/0.8)]" />
              <ol className="relative flex justify-between">
                {STAGES.map((s, i) => (
                  <li key={s.label} className="flex flex-col items-center gap-1.5">
                    <span className={`size-3 rounded-full ${i <= 2 ? s.dot : "border border-white/25 bg-black"}`} />
                    <span className={`text-[12px] ${i <= 2 ? "text-white/70" : "text-white/35"}`}>{s.label}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* plain-language updates */}
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.02] px-2 py-2">
            <p className="px-3 pb-1 pt-1.5 text-[12px] text-white/45">Today’s updates</p>
            <ul>
              {UPDATES.map((u, i) => (
                <li key={u.who} className="tb-line flex items-center gap-3 rounded-xl px-3 py-2" style={{ animationDelay: `${250 + i * 350}ms` }}>
                  <Avatar name={u.who} size={26} />
                  <p className="min-w-0 flex-1 truncate text-[13.5px] text-white/60">
                    <span className="font-medium text-white/85">{u.who.split(" ")[0]}</span> {u.text}
                  </p>
                  <span className="text-[11.5px] text-white/35">{u.when}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
