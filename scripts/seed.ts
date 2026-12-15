/* Demo data: npm run seed   (password for every demo user: teamboard123) */
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { DDL } from "../lib/db";

const db = createClient({ url: process.env.DATABASE_URL || "file:teamboard.db", authToken: process.env.DATABASE_AUTH_TOKEN });

async function main() {
  await db.executeMultiple(DDL);
  const { rows: existing } = await db.execute("SELECT count(*) AS n FROM issues");
  if (Number(existing[0].n) > 0) { console.log("Database already has tickets — skipping seed."); return; }

  const ts = new Date().toISOString();
  const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const hash = await bcrypt.hash("teamboard123", 10);

  const people = [
    ["Spandana R", "spandana@compup.io", "Engineering lead", "admin"],
    ["Priya Nair", "priya@compup.io", "Frontend engineer", "member"],
    ["Rahul Mehta", "rahul@compup.io", "Backend engineer", "member"],
    ["Ana Torres", "ana@compup.io", "Full-stack engineer", "member"],
    ["Kiran Rao", "kiran@compup.io", "QA engineer", "member"],
  ];
  for (const [name, email, title, role] of people)
    await db.execute({ sql: "INSERT OR IGNORE INTO users (name,email,title,role,password_hash,created_at) VALUES (?,?,?,?,?,?)", args: [name, email, title, role, hash, ts] });
  const uid = async (email: string) => Number((await db.execute({ sql: "SELECT id FROM users WHERE email=?", args: [email] })).rows[0].id);

  for (const [k, n, d] of [["CMP", "CompUp Platform", "Core comp & payroll product"], ["HRX", "HR Experience", "Employee-facing portal"], ["OPS", "Internal ops", "Infra, tooling, CI"]])
    await db.execute({ sql: "INSERT OR IGNORE INTO projects (key,name,description,created_at) VALUES (?,?,?,?)", args: [k, n, d, ts] });
  for (const c of ["Acme Corp", "Northwind", "Globex"])
    await db.execute({ sql: "INSERT OR IGNORE INTO clients (name,created_at) VALUES (?,?)", args: [c, ts] });

  const pid = async (k: string) => Number((await db.execute({ sql: "SELECT id FROM projects WHERE key=?", args: [k] })).rows[0].id);
  const cid = async (n: string | null) => (n ? Number((await db.execute({ sql: "SELECT id FROM clients WHERE name=?", args: [n] })).rows[0].id) : null);

  const tickets: [string, string, string, string, string, string, string | null, string | null, number | null, number | null][] = [
    // project, title, type, status, priority, env, assignee, client, dueOffset, points
    ["CMP", "Payroll export to CSV with custom column mapping", "feature", "in_review", "high", "demo", "priya@compup.io", "Acme Corp", 1, 5],
    ["CMP", "Salary band editor: bulk update via spreadsheet upload", "feature", "in_progress", "high", "dev", "ana@compup.io", null, 4, 8],
    ["CMP", "EPF revision letters render wrong annexure rows", "bug", "in_progress", "urgent", "production", "rahul@compup.io", "Northwind", 0, 3],
    ["CMP", "Compensation letter templates: Jinja row-hide conditions", "improvement", "todo", "medium", "local", "spandana@compup.io", null, 6, 3],
    ["CMP", "SSO callback fails for Okta tenants", "bug", "blocked", "urgent", "dev", "rahul@compup.io", "Globex", -1, 5],
    ["HRX", "Leave balance widget on employee dashboard", "feature", "in_progress", "medium", "local", "priya@compup.io", null, 5, 5],
    ["HRX", "Payslip PDF download on mobile Safari", "bug", "todo", "high", "local", "kiran@compup.io", "Acme Corp", 3, 2],
    ["HRX", "Onboarding checklist v2", "feature", "backlog", "low", "local", null, null, null, 13],
    ["OPS", "Preview deployments for every PR", "task", "done", "medium", "production", "ana@compup.io", null, -3, 3],
    ["OPS", "Spike: move file storage to R2", "spike", "todo", "low", "local", "spandana@compup.io", null, 9, 2],
    ["CMP", "Regression suite for offer-letter generation", "task", "in_review", "medium", "dev", "kiran@compup.io", null, 2, 3],
    ["CMP", "Equity grant modeling: vesting schedule preview", "feature", "todo", "medium", "local", "ana@compup.io", "Northwind", 12, 8],
  ];
  let pos = 1;
  for (const [pk, title, type, status, prio, env, a, c, due, pts] of tickets) {
    const p = await pid(pk);
    const num = Number((await db.execute({ sql: "UPDATE projects SET next_number = next_number + 1 WHERE id=? RETURNING next_number", args: [p] })).rows[0].next_number) - 1;
    const assignee = a ? await uid(a) : null;
    const r = await db.execute({
      sql: `INSERT INTO issues (project_id,number,title,description,type,status,priority,environment,assignee_id,reporter_id,client_id,due_date,points,position,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`,
      args: [p, num, title, "", type, status, prio, env, assignee, await uid("spandana@compup.io"), await cid(c), due == null ? null : day(due), pts, pos++, ts, ts],
    });
    await db.execute({ sql: "INSERT INTO activity (issue_id,user_id,source,action,created_at) VALUES (?,?,?,?,?)", args: [Number(r.rows[0].id), await uid("spandana@compup.io"), "web", "created", ts] });
  }

  const today = day(0);
  const ups: [string, string, string, string, string][] = [
    ["priya@compup.io", "Finished CSV column mapping for payroll export; pushed to demo for Acme.", "Address review comments on CMP-1, then start the leave balance widget.", "", "standup"],
    ["rahul@compup.io", "Hotfixed EPF annexure rows on prod for Northwind.", "Keep digging on the Okta SSO callback.", "Need Okta staging tenant credentials from DevOps.", "standup"],
    ["kiran@compup.io", "Wrote 14 regression cases for offer letters.", "Repro payslip download on Safari iOS 18.", "", "web"],
  ];
  for (const [e, y, t, b, s] of ups)
    await db.execute({ sql: "INSERT OR IGNORE INTO standups (user_id,date,yesterday,today,blockers,source,meeting_title,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)", args: [await uid(e), today, y, t, b, s, s === "standup" ? "Daily standup" : null, ts, ts] });

  console.log("Seeded. Sign in as spandana@compup.io / teamboard123");
}
main().catch((e) => { console.error(e); process.exit(1); });
