import { Logo } from "./logo";
import type { ConfigProblem } from "@/lib/config";

const STEPS: Record<ConfigProblem | "db-unreachable", { title: string; body: React.ReactNode }> = {
  "db-missing": {
    title: "Connect the Supabase database",
    body: (
      <>
        In Supabase, open <b>Connect</b> on your project and copy the <b>Transaction pooler</b> URI (port 6543). Set it as{" "}
        <code>DATABASE_URL</code> in Vercel → Project → Settings → Environment Variables, replacing <code>[YOUR-PASSWORD]</code>{" "}
        with your database password. Then redeploy.
      </>
    ),
  },
  "secret-missing": {
    title: "Set a session secret",
    body: (
      <>
        Add <code>SESSION_SECRET</code> with a long random value (for example, the output of <code>openssl rand -hex 32</code>), then redeploy.
      </>
    ),
  },
  "db-unreachable": {
    title: "Can’t reach the database",
    body: (
      <>
        <code>DATABASE_URL</code> is set, but the connection failed. Check the password, use the <b>Transaction pooler</b>{" "}
        URI from Supabase (port 6543), and make sure the project isn’t paused.
      </>
    ),
  },
};

export function SetupRequired({ problems, detail }: { problems: (ConfigProblem | "db-unreachable")[]; detail?: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-6 py-16">
      <div className="w-full max-w-xl">
        <Logo />
        <h1 className="mt-8 text-[24px] font-bold tracking-[-0.015em] text-ink">Almost there: finish setup</h1>
        <p className="mt-1 text-ink-3">Teamboard needs these settings before your team can sign in.</p>
        <ol className="mt-6 space-y-3">
          {problems.map((p, i) => (
            <li key={p} className="card flex gap-4 p-5">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-signal-soft text-[13px] font-bold text-signal-dark tabular-nums">{i + 1}</span>
              <div className="min-w-0 text-[14px] leading-relaxed text-ink-2 [&_code]:rounded [&_code]:bg-hover [&_code]:px-1 [&_code]:text-[13px] [&_code]:text-ink">
                <p className="font-bold text-ink">{STEPS[p].title}</p>
                <p className="mt-1">{STEPS[p].body}</p>
              </div>
            </li>
          ))}
        </ol>
        {detail && <p className="mt-4 break-words rounded-lg bg-bad-soft px-3 py-2 font-mono text-[12px] text-bad">{detail}</p>}
      </div>
    </main>
  );
}
