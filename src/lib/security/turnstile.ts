import type { Env } from "@/lib/env";
import { allowedOrigins } from "./request";

const verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileOutcome = "passed" | "rejected" | "unavailable";

export async function verifyTurnstile(
  env: Pick<Env, "TURNSTILE_SECRET_KEY" | "SITE_ENV" | "ALLOWED_ORIGINS">,
  token: string | undefined,
  send: typeof fetch = fetch,
): Promise<TurnstileOutcome> {
  if (!env.TURNSTILE_SECRET_KEY) return env.SITE_ENV === "production" ? "unavailable" : "passed";
  if (!token) return "rejected";
  try {
    const response = await send(verifyUrl, {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return "unavailable";
    const result = (await response.json()) as { success?: boolean; hostname?: string };
    const expected = [...allowedOrigins(env)].map((origin) => new URL(origin).hostname);
    const rightSite = env.SITE_ENV !== "production" || expected.includes(result.hostname ?? "");
    return result.success === true && rightSite ? "passed" : "rejected";
  } catch {
    return "unavailable";
  }
}
