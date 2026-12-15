import { decodeIdToken } from "arctic";
import { eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { startSession } from "@/lib/auth";
import { configProblems } from "@/lib/config";
import { now, ready } from "@/lib/db";
import { googleClient, googleConfigured, OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE } from "@/lib/google";
import { projects, users } from "@/lib/schema";

type Claims = { sub: string; email?: string; email_verified?: boolean; name?: string; hd?: string };

function fail(req: Request, code: string) {
  return NextResponse.redirect(new URL(`/login?error=${code}`, req.url));
}

/** GET /api/auth/google/callback — Google sends the user back here. */
export async function GET(req: Request) {
  if (!googleConfigured() || configProblems().length) return fail(req, "google_not_configured");
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get(OAUTH_STATE_COOKIE)?.value;
  const verifier = jar.get(OAUTH_VERIFIER_COOKIE)?.value;
  jar.delete(OAUTH_STATE_COOKIE);
  jar.delete(OAUTH_VERIFIER_COOKIE);
  if (url.searchParams.get("error")) return fail(req, "google_cancelled");
  if (!code || !state || !expected || !verifier || state !== expected) return fail(req, "google_state");

  let claims: Claims;
  try {
    const tokens = await googleClient(req).validateAuthorizationCode(code, verifier);
    // The ID token comes straight from Google's token endpoint over TLS, so its claims can be trusted as-is.
    claims = decodeIdToken(tokens.idToken()) as Claims;
  } catch {
    return fail(req, "google_failed");
  }
  const email = claims.email?.toLowerCase();
  if (!email || !claims.email_verified) return fail(req, "google_unverified");

  const db = await ready();
  // 1) Already linked to this Google account, 2) existing account with the same email (link it), 3) new account.
  let [u] = await db.select().from(users).where(eq(users.googleSub, claims.sub));
  if (!u) {
    [u] = await db.select().from(users).where(eq(users.email, email));
    if (u) [u] = await db.update(users).set({ googleSub: claims.sub }).where(eq(users.id, u.id)).returning();
  }
  if (!u) {
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(users);
    const domain = process.env.ALLOWED_EMAIL_DOMAIN?.toLowerCase();
    const allowed = n === 0 || (domain && email.endsWith(`@${domain}`));
    if (!allowed) return fail(req, domain ? "google_domain" : "signup_closed");
    [u] = await db
      .insert(users)
      .values({ name: claims.name || email.split("@")[0], email, googleSub: claims.sub, passwordHash: null, role: n === 0 ? "admin" : "member", createdAt: now() })
      .returning();
    if (n === 0) await db.insert(projects).values({ key: "CMP", name: "CompUp", description: "Default project", createdAt: now() }).onConflictDoNothing();
  }
  await startSession(u.id);
  return NextResponse.redirect(new URL("/", req.url));
}
