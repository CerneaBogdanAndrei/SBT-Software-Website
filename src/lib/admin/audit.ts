import { desc, eq } from "drizzle-orm";
import type { Database } from "@/db/client";
import { adminUsers, auditLogs } from "@/db/schema";

export type AuditAction =
  | "login"
  | "login_failed"
  | "logout"
  | "recovery_code_used"
  | "password_changed"
  | "two_factor_enabled"
  | "two_factor_disabled"
  | "other_sessions_closed"
  | "leads_viewed"
  | "lead_status_changed";

export async function recordAudit(
  db: Database,
  adminId: string | null,
  action: AuditAction,
  details: Record<string, string | number> = {},
): Promise<void> {
  await db.insert(auditLogs).values({ adminId, action, details });
}

export function recentAudit(db: Database, limit = 50) {
  return db
    .select({
      id: auditLogs.id,
      createdAt: auditLogs.createdAt,
      action: auditLogs.action,
      email: adminUsers.email,
    })
    .from(auditLogs)
    .leftJoin(adminUsers, eq(auditLogs.adminId, adminUsers.id))
    .orderBy(desc(auditLogs.id))
    .limit(limit);
}

export type AuditEntry = Awaited<ReturnType<typeof recentAudit>>[number];
