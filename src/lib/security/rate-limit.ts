import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { rateLimits } from "@/db/schema";

export type RateLimitRule = { scope: string; limit: number; windowMs: number };

export const leadRule: RateLimitRule = { scope: "lead", limit: 5, windowMs: 10 * 60_000 };
export const siteCheckRule: RateLimitRule = { scope: "check", limit: 6, windowMs: 10 * 60_000 };
export const loginRule: RateLimitRule = { scope: "login", limit: 10, windowMs: 15 * 60_000 };
export const loginAccountRule: RateLimitRule = {
  scope: "login-account",
  limit: 20,
  windowMs: 60 * 60_000,
};

export function rateLimitKey(
  rule: RateLimitRule,
  address: string,
  secret: string,
  now: number,
): string {
  const window = Math.floor(now / rule.windowMs);
  return createHmac("sha256", secret).update(`${rule.scope}|${window}|${address}`).digest("hex");
}

export async function consumeRateLimit(
  db: Database,
  rule: RateLimitRule,
  address: string,
  secret: string,
  now = Date.now(),
): Promise<boolean> {
  const key = rateLimitKey(rule, address, secret, now);
  await db.delete(rateLimits).where(lt(rateLimits.expiresAt, new Date(now)));
  const [row] = await db
    .insert(rateLimits)
    .values({ key, hits: 1, expiresAt: new Date(now + rule.windowMs) })
    .onConflictDoUpdate({ target: rateLimits.key, set: { hits: sql`${rateLimits.hits} + 1` } })
    .returning({ hits: rateLimits.hits });
  return (row?.hits ?? 1) <= rule.limit;
}
