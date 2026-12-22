import { after } from "next/server";
import type { Env } from "@/lib/env";
import { errorCode, logger } from "@/lib/logger";
import { createSmtpMailer } from "@/lib/mail/mailer";
import { securityAlert, type SecurityEvent } from "@/lib/mail/templates";

export function alertAdmin(env: Env, email: string, event: SecurityEvent): void {
  const { SMTP_URL, MAIL_FROM } = env;
  if (!SMTP_URL || !MAIL_FROM) return;
  after(() =>
    createSmtpMailer(SMTP_URL, MAIL_FROM)
      .send(securityAlert(email, event))
      .catch((error: unknown) =>
        logger.error({ event: "admin_alert_failed", code: errorCode(error) }),
      ),
  );
}
