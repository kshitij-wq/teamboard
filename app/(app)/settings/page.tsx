import { headers } from "next/headers";
import { addMember, changePassword, createClient, createProject } from "@/app/actions";
import { PageHeader } from "@/components/page-header";
import { MiniForm } from "@/components/settings-forms";
import { Avatar, ClientChip } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { lookups } from "@/lib/queries";
import { aiConfigured } from "@/lib/standup";

export const metadata = { title: "Settings" };

function Section({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line-soft py-8 first:border-t-0 first:pt-2 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div>
        <h2 className="text-[16px] font-bold text-ink">{title}</h2>
        <p className="mt-1 text-[13px] text-ink-3">{sub}</p>
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}

const input = "field h-9";

export default async function SettingsPage() {
  const me = await requireUser();
  const l = await lookups();
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const apiKeySet = !!process.env.TEAMBOARD_API_KEY;

  return (
    <div className="mx-auto max-w-[1100px] pb-16">
      <PageHeader title="Settings" sub="Projects, clients, teammates and the standup integration." />
      <div className="px-8">
        <Section title="Projects" sub="Each project has its own ticket keys, like CMP-12.">
          <div className="card divide-y divide-line-soft">
            {l.projects.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="grid h-6 min-w-10 place-items-center rounded bg-navy px-1.5 text-[11px] font-bold text-white">{p.key}</span>
                <span className="font-semibold text-ink">{p.name}</span>
                <span className="truncate text-[13px] text-ink-3">{p.description}</span>
              </div>
            ))}
          </div>
          <MiniForm action={createProject} submit="Add project">
            <input name="key" placeholder="KEY" maxLength={6} className={`${input} w-24 uppercase`} aria-label="Project key" />
            <input name="name" placeholder="Project name" className={`${input} w-56`} aria-label="Project name" />
            <input name="description" placeholder="Description (optional)" className={`${input} min-w-48 flex-1`} aria-label="Description" />
          </MiniForm>
        </Section>

        <Section title="Clients" sub="Tag tickets with the client they’re for. Untagged tickets are Generic.">
          <div className="flex flex-wrap gap-2">
            <ClientChip />
            {l.clients.map((c) => <ClientChip key={c.id} name={c.name} />)}
          </div>
          <MiniForm action={createClient} submit="Add client">
            <input name="name" placeholder="Client name" className={`${input} w-64`} aria-label="Client name" />
          </MiniForm>
        </Section>

        <Section title="Team" sub={me.role === "admin" ? "Add teammates with a temporary password they can change." : "Ask an admin to add teammates."}>
          <div className="card divide-y divide-line-soft">
            {l.users.map((u) => (
              <div key={u.id} className="flex items-center gap-3 px-4 py-2.5">
                <Avatar name={u.name} size={28} />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="font-semibold text-ink">{u.name}</p>
                  <p className="text-[12px] text-ink-3">{u.email}{u.title ? ` · ${u.title}` : ""}</p>
                </div>
                {u.role === "admin" && <span className="rounded bg-signal-soft px-1.5 py-0.5 text-[11px] font-bold text-signal-dark">Admin</span>}
              </div>
            ))}
          </div>
          {me.role === "admin" && (
            <MiniForm action={addMember} submit="Add teammate">
              <input name="name" placeholder="Full name" className={`${input} w-44`} aria-label="Full name" />
              <input name="email" type="email" placeholder="Email" className={`${input} w-52`} aria-label="Email" />
              <input name="title" placeholder="Role (optional)" className={`${input} w-40`} aria-label="Role" />
              <input name="password" type="text" placeholder="Temp password" className={`${input} w-40`} aria-label="Temporary password" />
              <select name="role" className={`${input} w-32`} aria-label="Access"><option value="member">Member</option><option value="admin">Admin</option></select>
            </MiniForm>
          )}
        </Section>

        <Section title="Standup integration" sub="How Claude in your daily standup call writes updates into Teamboard.">
          <div className="card space-y-4 p-5 text-[13.5px] text-ink-2">
            <div className="flex flex-wrap gap-2">
              <span className={`rounded px-2 py-0.5 text-[12px] font-bold ${aiConfigured() ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"}`}>
                ANTHROPIC_API_KEY {aiConfigured() ? "set" : "missing"}
              </span>
              <span className={`rounded px-2 py-0.5 text-[12px] font-bold ${apiKeySet ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"}`}>
                TEAMBOARD_API_KEY {apiKeySet ? "set" : "missing"}
              </span>
            </div>
            <p>After the call, send the transcript to the standup endpoint. Teamboard asks Claude to match each speaker to a teammate and each update to a ticket, then posts standups, moves statuses and environments, and creates tickets for new work.</p>
            <pre className="overflow-x-auto rounded-lg bg-navy-deep p-4 text-[12px] tracking-[0.01em] leading-relaxed text-[#DFEAFF]">{`curl -X POST ${origin}/api/standup \\
  -H "Authorization: Bearer $TEAMBOARD_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"meetingTitle":"Daily standup","transcript":"<full transcript>"}'`}</pre>
            <p>Already have structured notes? Post <code className="rounded bg-hover px-1">{`{"payload": {...}}`}</code> instead of a transcript to skip extraction. Add <code className="rounded bg-hover px-1">{`"dryRun": true`}</code> to preview without saving. <code className="rounded bg-hover px-1">GET /api/issues</code> lists open tickets, so a meeting assistant can see what everyone owns before the call starts.</p>
          </div>
        </Section>

        <Section title="Your account" sub={me.email}>
          <MiniForm action={changePassword} submit="Change password">
            <input name="current" type="password" placeholder="Current password" className={`${input} w-52`} aria-label="Current password" autoComplete="current-password" />
            <input name="next" type="password" placeholder="New password" className={`${input} w-52`} aria-label="New password" autoComplete="new-password" />
          </MiniForm>
        </Section>
      </div>
    </div>
  );
}
