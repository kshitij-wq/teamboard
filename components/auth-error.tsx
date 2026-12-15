const MESSAGES: Record<string, string> = {
  google_not_configured: "Google sign-in isn’t set up yet. Ask an admin to add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
  google_cancelled: "Google sign-in was cancelled.",
  google_state: "That sign-in link expired. Please try again.",
  google_failed: "Google couldn’t confirm the sign-in. Please try again.",
  google_unverified: "That Google account’s email isn’t verified.",
  google_domain: `Only ${process.env.ALLOWED_EMAIL_DOMAIN ? "@" + process.env.ALLOWED_EMAIL_DOMAIN : "company"} Google accounts can join. Ask an admin to add you.`,
  signup_closed: "Sign-up is closed. Ask an admin to add you from Settings, then continue with Google.",
};

export function AuthError({ code }: { code?: string }) {
  if (!code) return null;
  return <p role="alert" className="mb-4 rounded-lg bg-bad-soft px-3 py-2 type-subtitle2 text-bad-ink">{MESSAGES[code] ?? "Sign-in failed. Please try again."}</p>;
}
