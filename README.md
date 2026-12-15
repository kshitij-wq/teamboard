# Teamboard · CompUp

Internal task tracker for the CompUp tech team: who's working on what, which environment it's on (Local → Dev → Demo → Prod), which client it's for (or Generic), and when it's due. Daily standup updates flow in from the meeting through Claude.

## Database: Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **Connect** on the project and copy the **Transaction pooler** URI (port `6543`). Replace `[YOUR-PASSWORD]` with the database password.
3. Use that as `DATABASE_URL`. Tables are created automatically on first request, in their own `teamboard` schema. Supabase's auto-generated Data API only exposes `public`, so this data isn't reachable through it.

## Run locally

```bash
npm install
cp .env.example .env.local      # paste DATABASE_URL; set SESSION_SECRET
npm run seed                    # optional demo data: spandana@compup.io / teamboard123 (needs DATABASE_URL in your shell)
npm run dev                     # http://localhost:3000
```

The first person to register becomes admin and gets a default `CMP` project. After that, admins add teammates in **Settings**, or anyone with an `ALLOWED_EMAIL_DOMAIN` email can sign up.

## Deploy to Vercel

In Vercel → Project → Settings → Environment Variables, set:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Supabase Transaction pooler URI (port 6543) |
| `SESSION_SECRET` | output of `openssl rand -hex 32` |
| `ALLOWED_EMAIL_DOMAIN` | optional, e.g. `compup.io` |
| `ANTHROPIC_API_KEY` | optional, enables standup transcript import |
| `TEAMBOARD_API_KEY` | optional, token for `/api/standup` and `/api/issues` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APP_URL` | optional, enables Continue with Google |

**Keep Vercel and Supabase in the same region.** Every page makes several database queries, so a cross-ocean hop (for example Vercel in Washington DC and Supabase in Mumbai) makes saving feel slow. `vercel.json` pins functions to `bom1` (Mumbai) to sit next to a Supabase project in `ap-south-1`. If your Supabase project is elsewhere, change it to the nearest Vercel region. `/api/health` shows both regions and the round-trip time.

Redeploy after changing variables. If something is missing, the app shows a setup screen saying exactly what.

## Sign in with Google

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type **Web application**.
2. Add the **Authorized redirect URI** `https://<your-domain>/api/auth/google/callback`, plus `http://localhost:3000/api/auth/google/callback` for local dev.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `APP_URL` (your site URL) in Vercel and redeploy.

The **Continue with Google** button appears once these are set. Who can get in:
- A Google account whose email matches an existing account signs straight in (the accounts are linked).
- A new `@ALLOWED_EMAIL_DOMAIN` account is created automatically. The first person ever becomes admin.
- Anyone else is turned away until an admin adds them in Settings.

## Standup integration

| Path | How |
|---|---|
| **In the app** | Standup → *Import from meeting*: paste the transcript, review what Claude extracted, apply. |
| **Automated** | After the call, `POST /api/standup` with `Authorization: Bearer $TEAMBOARD_API_KEY` and `{"transcript": "...", "meetingTitle": "Daily standup"}`. |
| **Structured** | Post `{"payload": {...}}` (same shape as `StandupPayload` in `lib/standup.ts`) to skip extraction. `"dryRun": true` previews. |
| **Read** | `GET /api/issues?assignee=email` lists open tasks for a meeting assistant. |

Claude matches speakers to teammates and updates to existing tasks. Applying it posts each person's standup, changes status, environment, deadline and client where these were stated, adds the quote as a comment, and creates tasks for new work. Meeting imports never overwrite what someone typed by hand; they fill gaps or append.

## Theme

The look comes from the CompUp product theme, not hand-picked values:

- `design/compup-mui-theme.ts`: the product's MUI theme, unchanged, for reference.
- `lib/theme.ts`: the same values (palette, typography, shadows, customColors) without the MUI dependency. **Edit this to restyle the app.**
- `scripts/gen-theme.ts` turns it into `app/theme.generated.css` (runs automatically before `dev` and `build`, or `npm run theme`). That gives Tailwind color tokens (`bg-navy`, `text-signal`, `bg-ok-soft` …), shadows, and one utility per theme type variant: `type-h4`, `type-subtitle1`, `type-body3`, `type-caption`, `type-button-medium` and so on.

Components use only these tokens and type styles, so there are no stray hex values or font sizes.

## Stack

Next.js 15 (App Router, server actions) · Tailwind v4 with tokens generated from the CompUp theme · Drizzle + Postgres (Supabase) · `@anthropic-ai/sdk` (Claude Opus 5.5, structured outputs) · dnd-kit.

Keyboard: `C` or `⌘K` quick capture · `/` search · `B` board · `S` standup.

## Quick capture

Press `C` (or `⌘K`) anywhere and type one line. The shorthand is highlighted as you type, `Tab` completes names, `⇧↵` creates and keeps the box open for the next one, and `⌘↵` creates and opens the task.

```
fix(api): okta callback @rahul #globex ~dev !p1 >doing due:fri 3pt -- 500s after the SSO redirect
```

| Token | Means |
|---|---|
| `feat:` `fix:` `chore:` `spike:` `refactor:` | type (conventional-commit prefix) |
| `@name` / `@me` | assignee |
| `#client` / `#generic` | client |
| `~local` `~dev` `~demo` `~prod` | environment |
| `!p0` `!p1` `!p2` `!p3` (or `!urgent` `!high` `!med` `!low`) | priority |
| `>todo` `>doing` `>review` `>blocked` `>done` | status |
| `due:today` `due:tmr` `due:fri` `due:+3d` `due:2026-12-24` | deadline |
| `3pt` | story points |
| `/HRX` | project |
| `-- text` | description |
