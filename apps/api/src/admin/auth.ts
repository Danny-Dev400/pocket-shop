import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq, gt, lte, sql } from "drizzle-orm";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { getDb } from "../db/client.js";
import { adminSessions, signInAttempts } from "../db/schema.js";

/** Only for local development. It is public in this repository, so Vercel refuses it. */
export const DEV_PASSWORD = "local-admin-only";

const MIN_LENGTH = 12;
const MAX_FAILURES = 5;
const WAIT_MINUTES = 15;
const SESSION_HOURS = 8;
const COOKIE = "pocket-shop-admin";
const cookieOptions = { path: "/api/admin", httpOnly: true, sameSite: "Strict", secure: Boolean(process.env.VERCEL) } as const;

export type SignIn = { result: "ok" | "wrong_password" | "not_configured" } | { result: "locked"; minutes: number };

/** The admin password, or nothing when it is missing or too weak to be used. */
function getPassword(): string | undefined {
  const password = process.env.ADMIN_PASSWORD;
  if (password && password.length >= MIN_LENGTH && !(process.env.VERCEL && password === DEV_PASSWORD)) return password;
  console.error(`ADMIN_PASSWORD must have at least ${MIN_LENGTH} characters and not be the development one.`);
}

/** Keyed with the password: changing it ends every session. */
const hash = (value: string, password: string) => createHmac("sha256", password).update(value).digest("hex");

const sha256 = (value: string) => createHash("sha256").update(value).digest();

export async function signIn(c: Context, attempt: unknown): Promise<SignIn> {
  const password = getPassword();
  if (!password) return { result: "not_configured" };

  // Vercel sets this header itself, so a visitor cannot fake it to get more attempts.
  const client = hash(c.req.header("x-real-ip") ?? "local", password);
  const { failures, minutes } = await countAttempt(client);
  if (failures > MAX_FAILURES) return { result: "locked", minutes };
  if (typeof attempt !== "string" || !timingSafeEqual(sha256(attempt), sha256(password))) {
    return { result: "wrong_password" };
  }

  const db = getDb();
  await db.delete(signInAttempts).where(eq(signInAttempts.client, client));
  await db.delete(adminSessions).where(lte(adminSessions.expiresAt, sql`now()`));
  const token = randomBytes(32).toString("base64url");
  await db.insert(adminSessions).values({
    tokenHash: hash(token, password),
    expiresAt: sql`now() + make_interval(hours => ${SESSION_HOURS})`,
  });
  setCookie(c, COOKIE, token, { ...cookieOptions, maxAge: SESSION_HOURS * 3600 });
  return { result: "ok" };
}

/**
 * Counts the attempt before looking at the password, in one step, so many guesses sent at the same
 * time cannot slip through. Attempts made while waiting do not make the wait longer.
 */
async function countAttempt(client: string) {
  const { failures, lastFailureAt } = signInAttempts;
  const waited = sql`${lastFailureAt} <= now() - make_interval(mins => ${WAIT_MINUTES})`;
  const [row] = await getDb()
    .insert(signInAttempts)
    .values({ client, failures: 1, lastFailureAt: sql`now()` })
    .onConflictDoUpdate({
      target: signInAttempts.client,
      set: {
        failures: sql`case when ${waited} then 1 else least(${failures} + 1, ${MAX_FAILURES + 1}) end`,
        lastFailureAt: sql`case when ${waited} or ${failures} < ${MAX_FAILURES} then now() else ${lastFailureAt} end`,
      },
    })
    .returning({
      failures,
      minutes: sql<number>`ceil(${WAIT_MINUTES} - extract(epoch from now() - ${lastFailureAt}) / 60)::int`,
    });
  return row!;
}

export async function signOut(c: Context) {
  const password = getPassword();
  const token = getCookie(c, COOKIE);
  if (password && token) await getDb().delete(adminSessions).where(eq(adminSessions.tokenHash, hash(token, password)));
  deleteCookie(c, COOKIE, cookieOptions);
}

export const requireAdmin = createMiddleware(async (c, next) => {
  const token = getCookie(c, COOKIE);
  const password = token && getPassword();
  if (!token || !password) return c.json({ error: "Sign in first" }, 401);
  const [session] = await getDb()
    .select({ expiresAt: adminSessions.expiresAt })
    .from(adminSessions)
    .where(and(eq(adminSessions.tokenHash, hash(token, password)), gt(adminSessions.expiresAt, sql`now()`)));
  if (!session) return c.json({ error: "Sign in first" }, 401);
  await next();
});
