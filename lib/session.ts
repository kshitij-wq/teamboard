import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "tb_session";

/** In production, no SESSION_SECRET means no sessions at all (the setup screen explains why). */
function secret(): Uint8Array | null {
  const s = process.env.SESSION_SECRET;
  if (!s) return process.env.NODE_ENV === "production" ? null : new TextEncoder().encode("dev-only-insecure-secret");
  return new TextEncoder().encode(s);
}

export async function signSession(userId: number) {
  const key = secret();
  if (!key) throw new Error("SESSION_SECRET is not set");
  return new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(key);
}

export async function verifySession(token: string | undefined): Promise<number | null> {
  const key = secret();
  if (!token || !key) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return typeof payload.uid === "number" ? payload.uid : null;
  } catch {
    return null;
  }
}
