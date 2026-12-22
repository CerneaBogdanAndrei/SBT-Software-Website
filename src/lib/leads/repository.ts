import { and, desc, eq, inArray, isNull, lt, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import type { LeadStatus } from "@/config/lead-status";
import { leads, type Lead, type NewLead } from "@/db/schema";

export const maxNotificationAttempts = 8;

export async function insertLead(db: Database, lead: NewLead): Promise<Lead | null> {
  const [created] = await db
    .insert(leads)
    .values(lead)
    .onConflictDoNothing({ target: leads.idempotencyKey })
    .returning();
  return created ?? null;
}

export async function recordNotification(
  db: Database,
  id: string,
  status: "sent" | "failed",
): Promise<void> {
  await db
    .update(leads)
    .set({
      notificationStatus: status,
      notificationAttempts: sql`${leads.notificationAttempts} + 1`,
    })
    .where(eq(leads.id, id));
}

export async function findUnnotified(db: Database, olderThan: Date, limit = 50): Promise<Lead[]> {
  return db
    .select()
    .from(leads)
    .where(
      and(
        inArray(leads.notificationStatus, ["pending", "failed"]),
        lt(leads.notificationAttempts, maxNotificationAttempts),
        lt(leads.createdAt, olderThan),
        isNull(leads.anonymizedAt),
      ),
    )
    .orderBy(leads.createdAt)
    .limit(limit);
}

export async function anonymizeLeadsBefore(db: Database, cutoff: Date): Promise<number> {
  const rows = await db
    .update(leads)
    .set({
      name: "anonimizat",
      phone: "anonimizat",
      email: null,
      company: null,
      message: "anonimizat",
      utmTerm: null,
      utmContent: null,
      anonymizedAt: new Date(),
    })
    .where(and(lt(leads.createdAt, cutoff), isNull(leads.anonymizedAt)))
    .returning({ id: leads.id });
  return rows.length;
}

export function listLeads(db: Database): Promise<Lead[]> {
  return db.select().from(leads).orderBy(leads.createdAt);
}

export async function recentLeads(db: Database, status: LeadStatus | null, limit = 200) {
  return db
    .select({
      id: leads.id,
      createdAt: leads.createdAt,
      service: leads.service,
      name: leads.name,
      phone: leads.phone,
      email: leads.email,
      company: leads.company,
      message: leads.message,
      sourcePath: leads.sourcePath,
      status: leads.status,
      notificationStatus: leads.notificationStatus,
    })
    .from(leads)
    .where(and(isNull(leads.anonymizedAt), status ? eq(leads.status, status) : undefined))
    .orderBy(desc(leads.createdAt))
    .limit(limit);
}

export type LeadSummary = Awaited<ReturnType<typeof recentLeads>>[number];

export async function setLeadStatus(
  db: Database,
  id: string,
  status: LeadStatus,
): Promise<boolean> {
  const rows = await db
    .update(leads)
    .set({ status })
    .where(eq(leads.id, id))
    .returning({ id: leads.id });
  return rows.length > 0;
}
