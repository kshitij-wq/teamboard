import "server-only";
import { configProblems, DatabaseUnavailable } from "./config";
import { ready } from "./db";

/** Returns null when the app can serve requests, otherwise what's wrong (for the setup screen). */
export async function healthCheck() {
  const problems = configProblems();
  if (problems.length) return { problems, detail: undefined };
  try {
    await ready();
    return null;
  } catch (e) {
    const detail = e instanceof DatabaseUnavailable ? e.reason.replace(/postgres(ql)?:\/\/[^@\s]+@/g, "postgres://***@") : undefined;
    return { problems: ["db-unreachable" as const], detail };
  }
}
