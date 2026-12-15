import { Suspense } from "react";
import { and, eq, ne, sql } from "drizzle-orm";
import { Sidebar } from "@/components/sidebar";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/constants";
import { ready } from "@/lib/db";
import { lookups } from "@/lib/queries";
import { issues, standups } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const db = await ready();
  const [{ projects }, [mine], [blocked], [st]] = await Promise.all([
    lookups(),
    db.select({ n: sql<number>`count(*)` }).from(issues)
      .where(and(eq(issues.assigneeId, me.id), ne(issues.status, "done"), ne(issues.status, "backlog"))),
    db.select({ n: sql<number>`count(*)` }).from(issues).where(eq(issues.status, "blocked")),
    db.select({ n: sql<number>`count(*)` }).from(standups).where(and(eq(standups.userId, me.id), eq(standups.date, todayISO()))),
  ]);
  return (
    <div className="flex min-h-dvh">
      <Suspense fallback={<div className="w-[248px] shrink-0 border-r border-line-soft bg-paper" />}>
        <Sidebar
          me={{ name: me.name, email: me.email, title: me.title }}
          projects={projects}
          counts={{ mine: mine.n, blocked: blocked.n, standupMissing: st.n === 0 }}
        />
      </Suspense>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
