import { NextResponse } from "next/server";
import { z } from "zod";
import { checkApiKey } from "@/lib/auth";
import { todayISO } from "@/lib/constants";
import { aiConfigured, applyStandup, extractStandup, StandupPayload } from "@/lib/standup";

const Body = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  meetingTitle: z.string().optional(),
  transcript: z.string().optional(),
  payload: StandupPayload.optional(),
  dryRun: z.boolean().optional(),
});

/**
 * POST /api/standup — called after the daily standup (e.g. by Claude in the meeting).
 * Send { transcript } to have Claude extract updates, or { payload } with structured updates.
 */
export async function POST(req: Request) {
  if (!checkApiKey(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid body", issues: parsed.error.issues }, { status: 400 });
  const { transcript, meetingTitle, dryRun } = parsed.data;
  const date = parsed.data.date ?? todayISO();

  let payload = parsed.data.payload;
  if (!payload) {
    if (!transcript) return NextResponse.json({ error: "send either transcript or payload" }, { status: 400 });
    if (!aiConfigured()) return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured" }, { status: 503 });
    try {
      payload = await extractStandup(transcript, date, meetingTitle);
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "extraction failed" }, { status: 502 });
    }
  }
  if (meetingTitle && !payload.meetingTitle) payload.meetingTitle = meetingTitle;
  if (dryRun) return NextResponse.json({ date, payload, applied: false });
  const result = await applyStandup(payload, date, { actorId: null, source: "standup" });
  return NextResponse.json({ date, payload, applied: true, result });
}
