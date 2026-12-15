import { generateCodeVerifier, generateState } from "arctic";
import { NextResponse } from "next/server";
import { googleClient, googleConfigured, OAUTH_STATE_COOKIE, OAUTH_VERIFIER_COOKIE } from "@/lib/google";

/** GET /api/auth/google — start "Continue with Google" (OAuth 2.0 authorization code + PKCE). */
export async function GET(req: Request) {
  if (!googleConfigured()) return NextResponse.redirect(new URL("/login?error=google_not_configured", req.url));
  const state = generateState();
  const verifier = generateCodeVerifier();
  const url = googleClient(req).createAuthorizationURL(state, verifier, ["openid", "email", "profile"]);
  url.searchParams.set("prompt", "select_account");
  const domain = process.env.ALLOWED_EMAIL_DOMAIN;
  if (domain) url.searchParams.set("hd", domain); // hint: show only Workspace accounts on this domain

  const res = NextResponse.redirect(url);
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
  res.cookies.set(OAUTH_STATE_COOKIE, state, opts);
  res.cookies.set(OAUTH_VERIFIER_COOKIE, verifier, opts);
  return res;
}
