import { Suspense } from "react";
import { and, eq, ne, sql } from "drizzle-orm";
import { Sidebar } from "@/components/sidebar";
import { QuickCapture } from "@/components/quick-capture";
import { SetupRequired } from "@/components/setup-required";
import { healthCheck } from "@/lib/health";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/constants";
import { ready } from "@/lib/db";
import { lookups } from "@/lib/queries";
import { issues, standups } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const t0 = Date.now();
  const health = await healthCheck();
  if (health) return <SetupRequired problems={health.problems} detail={health.detail} />;
  const me = await requireUser();
  console.log(`[layout] user ${me.id} loaded +${Date.now() - t0}ms`);
  const db = await ready();
  const [{ projects, users, clients }, [mine], [blocked], [st]] = await Promise.all([
    lookups(),
    db.select({ n: sql<number>`count(*)::int` }).from(issues)
      .where(and(eq(issues.assigneeId, me.id), ne(issues.status, "done"), ne(issues.status, "backlog"))),
    db.select({ n: sql<number>`count(*)::int` }).from(issues).where(eq(issues.status, "blocked")),
    db.select({ n: sql<number>`count(*)::int` }).from(standups).where(and(eq(standups.userId, me.id), eq(standups.date, todayISO()))),
  ]);
  return (
    <div className="flex min-h-dvh">
      <Suspense fallback={<div className="h-dvh w-[248px] shrink-0 bg-sidebar" />}>
        <Sidebar
          me={{ name: me.name, email: me.email, title: me.title }}
          projects={projects}
          counts={{ mine: mine.n, blocked: blocked.n, standupMissing: st.n === 0 }}
        />
      </Suspense>
      <main className="min-w-0 flex-1">{children}</main>
      <QuickCapture
        lookups={{
          meId: me.id,
          users: users.map((u) => ({ id: u.id, name: u.name, email: u.email })),
          clients: clients.map((c) => ({ id: c.id, name: c.name })),
          projects: projects.map((p) => ({ id: p.id, key: p.key, name: p.name })),
        }}
      />
    </div>
  );
}
