import { recordAudit } from "@/lib/admin/audit";
import { adminReply, adminRoute } from "@/lib/admin/route";
import { isLeadStatus } from "@/config/lead-status";
import { recentLeads } from "@/lib/leads/repository";

export function GET(request: Request) {
  return adminRoute(request, async ({ db, admin }) => {
    const status = new URL(request.url).searchParams.get("status");
    const rows = await recentLeads(db, isLeadStatus(status) ? status : null);
    await recordAudit(db, admin.id, "leads_viewed", { count: rows.length });
    return adminReply(200, { leads: rows });
  });
}
