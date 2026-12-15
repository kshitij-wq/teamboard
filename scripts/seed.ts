/* Demo data: DATABASE_URL=... npm run seed   (password for every demo user: teamboard123) */
import bcrypt from "bcryptjs";
import { connect, DDL } from "../lib/db";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL (your Supabase connection string) first.");
  const pool = connect(process.env.DATABASE_URL);
  // tagged-template helper: sql`... ${value}` → parameterised pg query, returns rows
  const sql = async (strings: TemplateStringsArray, ...vals: unknown[]) =>
    (await pool.query(strings[0] + vals.map((_, i) => `$${i + 1}${strings[i + 1]}`).join(""), vals)).rows;
  await pool.query(DDL);
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM teamboard.issues`;
  if (n > 0) { console.log("Database already has tickets — skipping seed."); await pool.end(); return; }

  const ts = new Date().toISOString();
  const day = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
  const hash = await bcrypt.hash("teamboard123", 10);

  const people = [
    ["Spandana R", "spandana@compup.io", "Engineering lead", "admin"],
    ["Priya Nair", "priya@compup.io", "Frontend engineer", "member"],
    ["Rahul Mehta", "rahul@compup.io", "Backend engineer", "member"],
    ["Ana Torres", "ana@compup.io", "Full-stack engineer", "member"],
    ["Kiran Rao", "kiran@compup.io", "QA engineer", "member"],
  ];
  for (const [name, email, title, role] of people)
    await sql`INSERT INTO teamboard.users (name,email,title,role,password_hash,created_at) VALUES (${name},${email},${title},${role},${hash},${ts}) ON CONFLICT (email) DO NOTHING`;
  const uid = async (email: string) => (await sql`SELECT id FROM teamboard.users WHERE email=${email}`)[0].id as number;

  for (const [k, nm, d] of [["CMP", "CompUp Platform", "Core comp & payroll product"], ["HRX", "HR Experience", "Employee-facing portal"], ["OPS", "Internal ops", "Infra, tooling, CI"]])
    await sql`INSERT INTO teamboard.projects (key,name,description,created_at) VALUES (${k},${nm},${d},${ts}) ON CONFLICT (key) DO NOTHING`;
  for (const c of ["Acme Corp", "Northwind", "Globex"])
    await sql`INSERT INTO teamboard.clients (name,created_at) VALUES (${c},${ts}) ON CONFLICT (name) DO NOTHING`;
  const pid = async (k: string) => (await sql`SELECT id FROM teamboard.projects WHERE key=${k}`)[0].id as number;
  const cid = async (nm: string | null) => (nm ? ((await sql`SELECT id FROM teamboard.clients WHERE name=${nm}`)[0].id as number) : null);

  const tickets: [string, string, string, string, string, string, string | null, string | null, number | null, number | null][] = [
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
  const reporter = await uid("spandana@compup.io");
  let pos = 1;
  for (const [pk, title, type, status, prio, env, a, c, due, pts] of tickets) {
    const p = await pid(pk);
    const [{ next_number }] = await sql`UPDATE teamboard.projects SET next_number = next_number + 1 WHERE id=${p} RETURNING next_number`;
    const assignee = a ? await uid(a) : null;
    const [{ id }] = await sql`
      INSERT INTO teamboard.issues (project_id,number,title,description,type,status,priority,environment,assignee_id,reporter_id,client_id,due_date,points,position,created_at,updated_at)
      VALUES (${p},${next_number - 1},${title},'',${type},${status},${prio},${env},${assignee},${reporter},${await cid(c)},${due == null ? null : day(due)},${pts},${pos++},${ts},${ts})
      RETURNING id`;
    await sql`INSERT INTO teamboard.activity (issue_id,user_id,source,action,created_at) VALUES (${id},${reporter},'web','created',${ts})`;
  }

  const ups: [string, string, string, string, string][] = [
    ["priya@compup.io", "Finished CSV column mapping for payroll export; pushed to demo for Acme.", "Address review comments on CMP-1, then start the leave balance widget.", "", "standup"],
    ["rahul@compup.io", "Hotfixed EPF annexure rows on prod for Northwind.", "Keep digging on the Okta SSO callback.", "Need Okta staging tenant credentials from DevOps.", "standup"],
    ["kiran@compup.io", "Wrote 14 regression cases for offer letters.", "Repro payslip download on Safari iOS 18.", "", "web"],
  ];
  for (const [e, y, t, b, s] of ups)
    await sql`INSERT INTO teamboard.standups (user_id,date,yesterday,today,blockers,source,meeting_title,created_at,updated_at)
              VALUES (${await uid(e)},${day(0)},${y},${t},${b},${s},${s === "standup" ? "Daily standup" : null},${ts},${ts}) ON CONFLICT (user_id,date) DO NOTHING`;

  console.log("Seeded. Sign in as spandana@compup.io / teamboard123");
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
