import { adminReply, adminRoute } from "@/lib/admin/route";
import { isLeadStatus } from "@/config/lead-status";
import { recentLeads } from "@/lib/leads/repository";

export function GET(request: Request) {
  return adminRoute(request, async ({ db }) => {
    const status = new URL(request.url).searchParams.get("status");
    const rows = await recentLeads(db, isLeadStatus(status) ? status : null);
    return adminReply(200, { leads: rows });
  });
}
