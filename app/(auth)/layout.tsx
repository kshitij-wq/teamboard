import { AuthShowcase } from "@/components/auth-showcase";
import { Logo } from "@/components/logo";
import { SetupRequired } from "@/components/setup-required";
import { healthCheck } from "@/lib/health";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const health = await healthCheck();
  if (health) return <SetupRequired problems={health.problems} detail={health.detail} />;
  return (
    <main className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:overflow-hidden">
      <AuthShowcase />
      <section className="flex items-center justify-center overflow-y-auto bg-paper px-6 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </section>
    </main>
  );
}
