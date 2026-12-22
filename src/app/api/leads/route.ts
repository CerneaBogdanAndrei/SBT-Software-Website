import { after, NextResponse } from "next/server";
import { siteUrl } from "@/config/brand";
import { getDatabase } from "@/db/client";
import { getEnv, rateLimitSecret } from "@/lib/env";
import { notifyAboutLead } from "@/lib/leads/notify";
import { submitLead } from "@/lib/leads/submit";
import { errorCode, logger } from "@/lib/logger";
import { createSmtpMailer } from "@/lib/mail/mailer";
import { confirmationRule, consumeRateLimit, leadRule } from "@/lib/security/rate-limit";
import {
  BodyTooLargeError,
  clientAddress,
  isAllowedOrigin,
  isJson,
  readJsonBody,
} from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";

const maxBodyBytes = 32 * 1024;

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const env = getEnv();
  if (!isAllowedOrigin(request.headers.get("origin"), env))
    return reply(403, { code: "forbidden" });
  if (!isJson(request)) {
    return NextResponse.redirect(new URL("/formular-indisponibil", siteUrl), 303);
  }
  try {
    const payload = await readJsonBody(request, maxBodyBytes);
    const db = getDatabase(env.DATABASE_URL);
    const address = clientAddress(request.headers, env.TRUSTED_PROXY_HOPS);
    const result = await submitLead(payload, {
      db,
      allowRequest: () => consumeRateLimit(db, leadRule, address, rateLimitSecret(env)),
      verifyChallenge: (token) => verifyTurnstile(env, token),
    });
    if (result.kind === "invalid") return reply(422, { code: "invalid", errors: result.errors });
    if (result.kind === "too-fast") return reply(422, { code: "too-fast" });
    if (result.kind === "rate-limited") return reply(429, { code: "rate-limited" });
    if (result.kind === "challenge-failed") return reply(403, { code: "challenge-failed" });
    if (result.kind === "unavailable") return reply(503, { code: "unavailable" });
    const { lead } = result;
    if (lead) {
      logger.info({ event: "lead_saved", leadId: lead.id, service: lead.service });
      const mailer =
        env.SMTP_URL && env.MAIL_FROM ? createSmtpMailer(env.SMTP_URL, env.MAIL_FROM) : null;
      after(() =>
        notifyAboutLead(db, mailer, env.LEADS_NOTIFY_TO, lead, (email) =>
          consumeRateLimit(db, confirmationRule, email.toLowerCase(), rateLimitSecret(env)),
        ).catch((error: unknown) =>
          logger.error({ event: "lead_status_failed", leadId: lead.id, code: errorCode(error) }),
        ),
      );
    }
    return reply(201, { code: "accepted" });
  } catch (error) {
    if (error instanceof BodyTooLargeError) return reply(413, { code: "too-large" });
    logger.error({ event: "lead_request_failed", code: errorCode(error) });
    return reply(503, { code: "unavailable" });
  }
}
