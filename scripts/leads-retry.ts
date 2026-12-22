import { notifyAboutLead } from "../src/lib/leads/notify";
import { findUnnotified } from "../src/lib/leads/repository";
import { createSmtpMailer } from "../src/lib/mail/mailer";
import { requireEnv, runScript, withDatabase } from "./shared";

const minimumAgeMs = 2 * 60_000;

runScript(async () => {
  const mailer = createSmtpMailer(requireEnv("SMTP_URL"), requireEnv("MAIL_FROM"));
  const recipient = requireEnv("LEADS_NOTIFY_TO");
  await withDatabase(async (db) => {
    const waiting = await findUnnotified(db, new Date(Date.now() - minimumAgeMs));
    let sent = 0;
    for (const lead of waiting) {
      if (await notifyAboutLead(db, mailer, recipient, lead)) sent += 1;
    }
    console.log(`Sent ${sent} of ${waiting.length} waiting notifications`);
  });
});
