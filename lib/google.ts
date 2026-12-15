import "server-only";
import { Google } from "arctic";

export function googleConfigured() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** Callback URL Google redirects to. APP_URL pins it (recommended in production); otherwise derived from the request. */
export function googleRedirectUri(req: Request) {
  const base = process.env.APP_URL?.replace(/\/$/, "") || new URL(req.url).origin;
  return `${base}/api/auth/google/callback`;
}

export function googleClient(req: Request) {
  return new Google(process.env.GOOGLE_CLIENT_ID!, process.env.GOOGLE_CLIENT_SECRET!, googleRedirectUri(req));
}

export const OAUTH_STATE_COOKIE = "tb_oauth_state";
export const OAUTH_VERIFIER_COOKIE = "tb_oauth_verifier";
