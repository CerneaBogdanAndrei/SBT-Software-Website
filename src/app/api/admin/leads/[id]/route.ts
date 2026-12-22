import { z } from "zod";
import { leadStatuses } from "@/config/lead-status";
import { recordAudit } from "@/lib/admin/audit";
import { adminReply, adminRoute, readAdminBody } from "@/lib/admin/route";
import { setLeadStatus } from "@/lib/leads/repository";

const updateSchema = z.object({ status: z.enum(leadStatuses) }).strict();

export function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async ({ db, admin }) => {
    const id = z.uuid().safeParse((await params).id);
    const update = updateSchema.safeParse(await readAdminBody(request));
    if (!id.success || !update.success) return adminReply(400, { code: "invalid" });
    const found = await setLeadStatus(db, id.data, update.data.status);
    if (found) {
      const details = { leadId: id.data, status: update.data.status };
      await recordAudit(db, admin.id, "lead_status_changed", details);
    }
    return found ? adminReply(200, { code: "saved" }) : adminReply(404, { code: "not-found" });
  });
}
