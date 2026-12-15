# Teamboard · CompUp

Internal ticket tracker for the CompUp tech team: who's working on what, which environment it's on (Local → Dev → Demo → Prod), which client it's for (or Generic), and when it's due. Daily standup updates flow in from the meeting through Claude.

## Run locally

```bash
npm install
cp .env.example .env.local      # set SESSION_SECRET; optionally ANTHROPIC_API_KEY, TEAMBOARD_API_KEY
npm run seed                    # optional demo data: spandana@compup.io / teamboard123
npm run dev                     # http://localhost:3000
```

The first person to register becomes admin and gets a default `CMP` project. After that, admins add teammates in **Settings**, or anyone with an `ALLOWED_EMAIL_DOMAIN` email can sign up.

To share on your office network: `npm run build && npm start -- -H 0.0.0.0`, then teammates open `http://<your-ip>:3000`.

## Deploy to Vercel

Vercel has no persistent disk, so use a hosted libSQL database ([Turso](https://turso.tech), free tier):

1. `turso db create teamboard` → `turso db show teamboard --url` and `turso db tokens create teamboard`
2. In Vercel project settings, set `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `SESSION_SECRET`, and optionally `ANTHROPIC_API_KEY`, `TEAMBOARD_API_KEY`, `ALLOWED_EMAIL_DOMAIN`.
3. Deploy. Tables are created automatically on first request.

## Standup integration

| Path | How |
|---|---|
| **In the app** | Standup → *Import from meeting*: paste the transcript, review what Claude extracted, apply. |
| **Automated** | After the call, `POST /api/standup` with `Authorization: Bearer $TEAMBOARD_API_KEY` and `{"transcript": "...", "meetingTitle": "Daily standup"}`. |
| **Structured** | Post `{"payload": {...}}` (same shape as `StandupPayload` in `lib/standup.ts`) to skip extraction. `"dryRun": true` previews. |
| **Read** | `GET /api/issues?assignee=email` lists open tickets for a meeting assistant. |

Claude matches speakers to teammates and updates to existing tickets. Applying it posts each person's standup, changes status, environment, deadline and client where these were stated, adds the quote as a comment, and creates tickets for new work. Meeting imports never overwrite what someone typed by hand; they fill gaps or append.

## Stack

Next.js 15 (App Router, server actions) · Tailwind v4 with CompUp tokens (`app/globals.css`) · Drizzle + libSQL (SQLite file locally, Turso in prod) · `@anthropic-ai/sdk` (Claude Opus 5.5, structured outputs) · dnd-kit.

Keyboard: `C` new ticket · `/` search · `B` board · `S` standup.
