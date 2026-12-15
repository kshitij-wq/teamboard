import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { ready } from "./db";
import { users } from "./schema";
import { SESSION_COOKIE, signSession, verifySession } from "./session";

export const currentUser = cache(async () => {
  const jar = await cookies();
  const uid = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  const db = await ready();
  const [u] = await db.select().from(users).where(eq(users.id, uid));
  return u ?? null;
});

export async function requireUser() {
  const u = await currentUser();
  if (!u) redirect("/login");
  return u;
}

export async function startSession(userId: number) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await signSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Bearer-token check for machine clients (Claude in standups, scripts). */
export function checkApiKey(req: Request) {
  const expected = process.env.TEAMBOARD_API_KEY;
  if (!expected) return false;
  const got = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  return !!got && got === expected;
}
