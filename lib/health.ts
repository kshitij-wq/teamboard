import "server-only";
import { configProblems, DatabaseUnavailable } from "./config";
import { ready } from "./db";

/** Returns null when the app can serve requests, otherwise what's wrong (for the setup screen). */
export async function healthCheck() {
  const problems = configProblems();
  if (problems.length) return { problems, detail: undefined };
  try {
    // Never let a stalled database hang the page: answer within 10s either way.
    await Promise.race([
      ready(),
      new Promise((_, reject) => setTimeout(() => reject(new DatabaseUnavailable("the database didn’t respond within 10 seconds (possibly waiting on a lock)")), 10000)),
    ]);
    return null;
  } catch (e) {
    const detail = e instanceof DatabaseUnavailable ? e.reason.replace(/postgres(ql)?:\/\/[^@\s]+@/g, "postgres://***@") : undefined;
    return { problems: ["db-unreachable" as const], detail };
  }
}
