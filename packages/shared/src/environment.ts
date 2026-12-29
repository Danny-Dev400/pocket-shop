export type Environment = "local" | "preview" | "qa" | "production";

/**
 * QA is a Vercel project of its own, so Vercel calls it "production" too.
 * Only APP_ENV=qa, set in that project, tells them apart.
 */
export function environmentOf(env: Record<string, string | undefined>): Environment {
  if (!env.VERCEL) return "local";
  if (env.VERCEL_ENV !== "production") return "preview";
  return env.APP_ENV === "qa" ? "qa" : "production";
}
