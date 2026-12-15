import { Logo } from "@/components/logo";
import { SetupRequired } from "@/components/setup-required";
import { healthCheck } from "@/lib/health";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const health = await healthCheck();
  if (health) return <SetupRequired problems={health.problems} detail={health.detail} />;
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <section className="relative hidden overflow-hidden bg-[linear-gradient(135deg,#3462C8_0%,#102552_100%)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo dark />
        <div className="max-w-md">
          <p className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em]">
            What everyone’s building, where it’s deployed, and who it’s for.
          </p>
          <p className="mt-4 text-[16px] text-white/60">
            Standups flow in from the meeting automatically. Tickets move from local to production in one place.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[13px] font-semibold text-white/50" aria-hidden>
          {["Local", "Dev", "Demo", "Prod"].map((e, i) => (
            <span key={e} className="flex items-center gap-2">
              <span className={`h-1.5 w-10 rounded-full ${["bg-white/40", "bg-[#11A4D1]", "bg-[#FE9A00]", "bg-[#54D62C]"][i]}`} />
              {e}
            </span>
          ))}
        </div>
      </section>
      <section className="flex items-center justify-center bg-paper px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </section>
    </main>
  );
}
