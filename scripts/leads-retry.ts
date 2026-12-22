import { notifyAboutLead } from "../src/lib/leads/notify";
import { findUnnotified } from "../src/lib/leads/repository";
import { createSmtpMailer } from "../src/lib/mail/mailer";
import { getEnv, rateLimitSecret } from "../src/lib/env";
import { confirmationRule, consumeRateLimit } from "../src/lib/security/rate-limit";
import { requireEnv, runScript, withDatabase } from "./shared";

const minimumAgeMs = 2 * 60_000;

runScript(async () => {
  const mailer = createSmtpMailer(requireEnv("SMTP_URL"), requireEnv("MAIL_FROM"));
  const recipient = requireEnv("LEADS_NOTIFY_TO");
  await withDatabase(async (db) => {
    const waiting = await findUnnotified(db, new Date(Date.now() - minimumAgeMs));
    const allowConfirmation = (email: string) =>
      consumeRateLimit(db, confirmationRule, email.toLowerCase(), rateLimitSecret(getEnv()));
    let sent = 0;
    for (const lead of waiting) {
      if (await notifyAboutLead(db, mailer, recipient, lead, allowConfirmation)) sent += 1;
    }
    console.log(`Sent ${sent} of ${waiting.length} waiting notifications`);
  });
});
