import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { envIds, statusIds } from "./constants";
import { addComment, createIssue, updateIssue, upsertStandup, type Source } from "./mutations";
import { getIssueByKey, listIssues, lookups } from "./queries";

const Status = z.enum(statusIds as [string, ...string[]]);
const Env = z.enum(envIds as [string, ...string[]]);

export const StandupPayload = z.object({
  meetingTitle: z.string().nullable(),
  people: z.array(
    z.object({
      email: z.string().describe("Must be one of the roster emails"),
      yesterday: z.string().describe("What they finished or worked on since the last standup. Empty string if not said."),
      today: z.string().describe("What they plan to work on today. Empty string if not said."),
      blockers: z.string().describe("Blockers or asks for help. Empty string if none."),
      items: z.array(
        z.object({
          issueKey: z.string().nullable().describe("Existing ticket key like CMP-12 if this matches an open ticket, else null"),
          title: z.string().describe("Short ticket title (for new work) or the existing ticket title"),
          status: Status.nullable().describe("New status if it was stated or clearly implied, else null"),
          environment: Env.nullable().describe("Environment it is now on (local/dev/demo/production) if mentioned, else null"),
          clientName: z.string().nullable().describe("Client this is for, if mentioned; null for generic/internal"),
          dueDate: z.string().nullable().describe("Deadline as YYYY-MM-DD if mentioned, else null"),
          note: z.string().describe("One-line summary of what was said about this item"),
        }),
      ),
    }),
  ),
});
export type StandupPayload = z.infer<typeof StandupPayload>;

export function aiConfigured() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

/** Turn a raw standup transcript into structured per-person updates using Claude. */
export async function extractStandup(transcript: string, date: string, meetingTitle?: string | null): Promise<StandupPayload> {
  const { users, clients } = await lookups();
  const open = (await listIssues({})).filter((i) => i.status !== "done");

  const roster = users.map((u) => `- ${u.name} <${u.email}>${u.title ? ` (${u.title})` : ""}`).join("\n");
  const tickets = open
    .map((i) => `- ${i.key} [${i.status}, ${i.environment}] ${i.title} — ${i.assigneeName ?? "unassigned"}${i.clientName ? `, client: ${i.clientName}` : ""}`)
    .join("\n");

  const system = `You turn engineering daily-standup transcripts into structured ticket updates for the team's internal tracker.
Rules:
- Only include people on the roster; match spoken names/nicknames to roster emails. Skip anyone you can't match confidently.
- Prefer linking to an existing open ticket (issueKey) when someone talks about work that matches it; only use issueKey values from the list.
- Set status/environment/dueDate only when it was said or clearly implied ("pushed to demo" → environment demo; "done", "merged" → done; "stuck on" → blocked). Otherwise null.
- Resolve relative dates ("Friday", "end of week") against the meeting date.
- Keep yesterday/today/blockers short and factual, in the speaker's terms. Don't invent work that wasn't mentioned.`;

  const user = `Meeting date: ${date}${meetingTitle ? `\nMeeting: ${meetingTitle}` : ""}

<roster>
${roster}
</roster>

<clients>
${clients.map((c) => `- ${c.name}`).join("\n") || "(none yet)"}
</clients>

<open_tickets>
${tickets || "(none)"}
</open_tickets>

<transcript>
${transcript}
</transcript>`;

  const anthropic = new Anthropic();
  const response = await anthropic.beta.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: zodOutputFormat(StandupPayload) },
    system,
    messages: [{ role: "user", content: user }],
  });

  if (response.stop_reason === "refusal") throw new Error("Claude declined to process this transcript.");
  if (response.stop_reason === "max_tokens") throw new Error("Transcript too long to process in one pass — try splitting it.");
  const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return StandupPayload.parse(JSON.parse(text));
}

export type ApplyResult = { standups: number; updated: string[]; created: string[]; skipped: string[] };

/** Write extracted (or directly-posted) standup updates into the tracker. */
export async function applyStandup(
  payload: StandupPayload,
  date: string,
  opts: { actorId: number | null; source: Source; defaultProjectId?: number },
): Promise<ApplyResult> {
  const { users, clients, projects } = await lookups();
  const byEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const clientByName = new Map(clients.map((c) => [c.name.toLowerCase(), c]));
  const names = {
    assignee: Object.fromEntries(users.map((u) => [u.id, u.name])),
    client: Object.fromEntries(clients.map((c) => [c.id, c.name])),
  };
  const projectId = opts.defaultProjectId ?? projects[0]?.id;
  const res: ApplyResult = { standups: 0, updated: [], created: [], skipped: [] };

  for (const p of payload.people) {
    const u = byEmail.get(p.email.toLowerCase());
    if (!u) {
      res.skipped.push(`${p.email} (not on the team)`);
      continue;
    }
    if (p.yesterday || p.today || p.blockers) {
      await upsertStandup({ userId: u.id, date, yesterday: p.yesterday, today: p.today, blockers: p.blockers, source: opts.source, meetingTitle: payload.meetingTitle });
      res.standups++;
    }
    for (const item of p.items) {
      const clientId = item.clientName ? clientByName.get(item.clientName.toLowerCase())?.id ?? null : undefined;
      const existing = item.issueKey ? await getIssueByKey(item.issueKey) : null;
      if (existing) {
        await updateIssue(
          existing.issue.id,
          {
            status: item.status ?? undefined,
            environment: item.environment ?? undefined,
            dueDate: item.dueDate ?? undefined,
            clientId: clientId ?? undefined,
            assigneeId: existing.issue.assigneeId ?? u.id,
          },
          opts.actorId,
          opts.source,
          names,
        );
        if (item.note) await addComment(existing.issue.id, `**${u.name}** in standup: ${item.note}`, opts.actorId, opts.source);
        res.updated.push(existing.key);
      } else if (projectId && item.title) {
        const created = await createIssue(
          {
            projectId,
            title: item.title,
            description: item.note ? `From standup (${date}): ${item.note}` : "",
            status: item.status ?? "in_progress",
            environment: item.environment ?? "local",
            assigneeId: u.id,
            clientId: clientId ?? null,
            dueDate: item.dueDate,
          },
          opts.actorId,
          opts.source,
        );
        res.created.push(created.key);
      }
    }
  }
  return res;
}
