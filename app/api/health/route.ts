import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { users } from "@/lib/schema";
import { databaseUrl } from "@/lib/config";
import { ready } from "@/lib/db";
import { listIssues, lookups, recentActivity, standupsFor } from "@/lib/queries";
import { todayISO } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** Where Supabase lives, read from the pooler host (aws-0-ap-south-1.pooler.supabase.com → ap-south-1). */
function supabaseRegion() {
  try {
    const host = new URL(databaseUrl()).hostname;
    return host.match(/aws-\d+-([a-z]+-[a-z]+-\d+)\.pooler\.supabase\.com/)?.[1] ?? (host.includes("supabase") ? "unknown" : "not supabase");
  } catch {
    return "not set";
  }
}

/** GET /api/health — timings to diagnose slowness. Reveals no secrets. */
export async function GET(req: Request) {
  const deep = new URL(req.url).searchParams.get("deep") === "1";
  const t0 = performance.now();
  try {
    const db = await ready();
    const t1 = performance.now();
    const pings: number[] = [];
    for (let i = 0; i < 3; i++) {
      const s = performance.now();
      await db.execute(sql`select 1`);
      pings.push(Math.round(performance.now() - s));
    }
    // deep=1: run what the home page runs, concurrently, each step timed (finds hangs that one-at-a-time pings miss)
    let homePage: Record<string, unknown> | undefined;
    if (deep) {
      const timed = async (name: string, fn: () => Promise<unknown>) => {
        const s = performance.now();
        try { await fn(); return [name, `${Math.round(performance.now() - s)}ms`] as const; }
        catch (e) { return [name, `FAILED after ${Math.round(performance.now() - s)}ms: ${e instanceof Error ? e.message : e}`] as const; }
      };
      const s = performance.now();
      const results = await Promise.race([
        Promise.all([
          timed("lookups", () => lookups()),
          timed("listIssues", () => listIssues({})),
          timed("listIssues(mine)", () => listIssues({ assignee: "none" })),
          timed("recentActivity", () => recentActivity(8)),
          timed("standupsFor", () => standupsFor(todayISO())),
          timed("count", () => db.execute(sql`select count(*)::int from teamboard.issues`)),
          // what sign-in does: a parameterised query, the users lookup by email, and the password check
          timed("paramQuery", () => db.execute(sql`select ${42}::int as n`)),
          timed("usersByEmail", () => db.select({ id: users.id }).from(users).where(eq(users.email, "nobody@example.invalid"))),
          timed("bcryptCompare", () => bcrypt.compare("not-the-password", "$2b$10$abcdefghijklmnopqrstuuJ8T3m1fGqQJ9hZ7eO0x3Yb1kZbqzW6y")),
        ]),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("home-page queries did not finish within 25s")), 25000)),
      ]).catch((e) => [["all", e instanceof Error ? e.message : String(e)] as const]);
      homePage = { totalMs: Math.round(performance.now() - s), steps: Object.fromEntries(results) };
    }
    return NextResponse.json({
      ok: true,
      ...(homePage ? { homePage } : {}),
      vercelRegion: process.env.VERCEL_REGION ?? "local",
      supabaseRegion: supabaseRegion(),
      firstConnectMs: Math.round(t1 - t0),
      roundTripMs: pings,
      hint: Math.min(...pings) > 60
        ? "Each database round trip is slow: move the Vercel Function Region next to your Supabase region."
        : "Database round trips are fast.",
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message.replace(/postgres(ql)?:\/\/[^@\s]+@/g, "postgres://***@") : "failed" }, { status: 503 });
  }
}
