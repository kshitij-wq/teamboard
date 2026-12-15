/** Deployment config checks, so a missing env var shows a setup screen instead of a crash. */
export type ConfigProblem = "db-missing" | "secret-missing";

export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function configProblems(): ConfigProblem[] {
  const p: ConfigProblem[] = [];
  if (!databaseUrl()) p.push("db-missing");
  if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) p.push("secret-missing");
  return p;
}

export class DatabaseUnavailable extends Error {
  constructor(public reason: string) {
    super(`Database unavailable: ${reason}`);
  }
}
