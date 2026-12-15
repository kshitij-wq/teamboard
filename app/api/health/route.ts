import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { databaseUrl } from "@/lib/config";
import { ready } from "@/lib/db";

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
export async function GET() {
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
    return NextResponse.json({
      ok: true,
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
