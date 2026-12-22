import { NextResponse } from "next/server";
import { z } from "zod";
import { getDatabase } from "@/db/client";
import { getEnv, rateLimitSecret } from "@/lib/env";
import { errorCode, logger } from "@/lib/logger";
import { consumeRateLimit, siteCheckRule } from "@/lib/security/rate-limit";
import {
  BodyTooLargeError,
  clientAddress,
  isAllowedOrigin,
  readJsonBody,
} from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { inspectSite } from "@/lib/site-check/inspect";
import { createLimiter } from "@/lib/site-check/limiter";
import { parseTarget, SiteCheckError } from "@/lib/site-check/safe-request";

const requestSchema = z.object({
  url: z.string().max(2048),
  turnstileToken: z.string().max(4096).optional(),
});

const limiter = createLimiter(4);

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const env = getEnv();
  if (!isAllowedOrigin(request.headers.get("origin"), env))
    return reply(403, { code: "forbidden" });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply(415, { code: "not-allowed" });
  }
  try {
    const payload = requestSchema.safeParse(await readJsonBody(request, 8 * 1024));
    if (!payload.success) return reply(422, { code: "not-allowed" });
    parseTarget(payload.data.url);
    const allowed = await consumeRateLimit(
      getDatabase(env.DATABASE_URL),
      siteCheckRule,
      clientAddress(request.headers, env.TRUSTED_PROXY_HOPS),
      rateLimitSecret(env),
    );
    if (!allowed) return reply(429, { code: "rate-limited" });
    const challenge = await verifyTurnstile(env, payload.data.turnstileToken);
    if (challenge === "rejected") return reply(403, { code: "challenge-failed" });
    if (challenge === "unavailable") return reply(503, { code: "unavailable" });
    const report = await limiter.run(() => inspectSite(payload.data.url));
    return reply(200, { report });
  } catch (error) {
    if (error instanceof SiteCheckError) {
      return reply(error.code === "busy" ? 503 : 422, { code: error.code });
    }
    if (error instanceof BodyTooLargeError) return reply(413, { code: "not-allowed" });
    logger.error({ event: "site_check_failed", code: errorCode(error) });
    return reply(503, { code: "unavailable" });
  }
}
