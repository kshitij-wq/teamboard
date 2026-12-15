import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <section className="relative hidden overflow-hidden bg-navy-deep p-12 text-white lg:flex lg:flex-col lg:justify-between">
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
              <span className={`h-1.5 w-10 rounded-full ${i < 3 ? "bg-signal" : "bg-white/15"}`} />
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
