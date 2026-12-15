import { NextResponse } from "next/server";
import { checkApiKey } from "@/lib/auth";
import { listIssues, lookups } from "@/lib/queries";

/** GET /api/issues?assignee=email&status=in_progress&all=1 — open tickets for machine clients. */
export async function GET(req: Request) {
  if (!checkApiKey(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const { users } = await lookups();
  const email = url.searchParams.get("assignee")?.toLowerCase();
  const user = email ? users.find((u) => u.email.toLowerCase() === email) : undefined;
  if (email && !user) return NextResponse.json({ issues: [] });
  const rows = await listIssues({
    assignee: user ? String(user.id) : undefined,
    status: url.searchParams.get("status") ?? undefined,
    project: url.searchParams.get("project") ?? undefined,
  });
  const all = url.searchParams.get("all") === "1";
  const byId = new Map(users.map((u) => [u.id, u.email]));
  return NextResponse.json({
    issues: rows
      .filter((r) => all || r.status !== "done")
      .map((r) => ({
        key: r.key, title: r.title, type: r.type, status: r.status, priority: r.priority,
        environment: r.environment, client: r.clientName ?? "Generic", dueDate: r.dueDate,
        assignee: r.assigneeName, assigneeEmail: r.assigneeId ? byId.get(r.assigneeId) : null,
      })),
  });
}
