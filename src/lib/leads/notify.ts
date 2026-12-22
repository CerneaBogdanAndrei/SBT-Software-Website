import type { Database } from "@/db/client";
import type { Lead } from "@/db/schema";
import type { Mailer } from "@/lib/mail/mailer";
import { leadConfirmation, leadNotification } from "@/lib/mail/templates";
import { errorCode, logger } from "@/lib/logger";
import { recordNotification } from "./repository";

export async function notifyAboutLead(
  db: Database,
  mailer: Mailer | null,
  notifyTo: string | undefined,
  lead: Lead,
  allowConfirmation: (email: string) => Promise<boolean>,
): Promise<boolean> {
  try {
    if (!mailer || !notifyTo) throw Object.assign(new Error(), { code: "MAIL_NOT_CONFIGURED" });
    await mailer.send(leadNotification(lead, notifyTo));
  } catch (error) {
    logger.error({ event: "lead_notification_failed", leadId: lead.id, code: errorCode(error) });
    await recordNotification(db, lead.id, "failed");
    return false;
  }
  await recordNotification(db, lead.id, "sent");
  if (lead.email) {
    try {
      if (!(await allowConfirmation(lead.email))) return true;
      await mailer.send(leadConfirmation({ ...lead, email: lead.email }));
    } catch (error) {
      logger.warn({ event: "lead_confirmation_failed", leadId: lead.id, code: errorCode(error) });
    }
  }
  return true;
}
