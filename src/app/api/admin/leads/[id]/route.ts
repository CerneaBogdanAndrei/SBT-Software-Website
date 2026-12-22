import { z } from "zod";
import { leadStatuses } from "@/config/lead-status";
import { adminReply, adminRoute, maxAdminBodyBytes } from "@/lib/admin/route";
import { setLeadStatus } from "@/lib/leads/repository";
import { readJsonBody } from "@/lib/security/request";

const updateSchema = z.object({ status: z.enum(leadStatuses) }).strict();

export function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return adminRoute(request, async ({ db }) => {
    const id = z.uuid().safeParse((await params).id);
    const update = updateSchema.safeParse(await readJsonBody(request, maxAdminBodyBytes));
    if (!id.success || !update.success) return adminReply(400, { code: "invalid" });
    const found = await setLeadStatus(db, id.data, update.data.status);
    return found ? adminReply(200, { code: "saved" }) : adminReply(404, { code: "not-found" });
  });
}
