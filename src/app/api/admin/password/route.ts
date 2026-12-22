import { z } from "zod";
import { changePassword, describeDevice, openSession } from "@/lib/admin/accounts";
import { alertAdmin } from "@/lib/admin/alerts";
import { recordAudit } from "@/lib/admin/audit";
import { authenticate } from "@/lib/admin/authenticate";
import { maximumPasswordLength, passwordProblem } from "@/lib/admin/password";
import { adminReply, adminRoute, readAdminBody, storeSessionToken } from "@/lib/admin/route";

const changeSchema = z
  .object({
    password: z.string().min(1).max(maximumPasswordLength),
    code: z.string().max(40).optional(),
    next: z.string().max(1000),
  })
  .strict();

export function PUT(request: Request) {
  return adminRoute(
    request,
    async ({ db, env, admin }) => {
      const parsed = changeSchema.safeParse(await readAdminBody(request));
      if (!parsed.success) return adminReply(400, { code: "invalid" });
      const { password, code, next } = parsed.data;
      const problem =
        next === password
          ? "Alege o parolă diferită de cea actuală."
          : passwordProblem(next, admin.email);
      if (problem) return adminReply(422, { code: "weak-password", message: problem });
      const result = await authenticate({ db, env }, { email: admin.email, password, code });
      if ("failure" in result) {
        return adminReply(result.failure === "rate-limited" ? 429 : 403, { code: result.failure });
      }
      await changePassword(db, admin.id, next);
      const device = describeDevice(request.headers.get("user-agent"));
      await storeSessionToken(env, await openSession(db, admin.id, device));
      await recordAudit(db, admin.id, "password_changed");
      alertAdmin(env, admin.email, "password");
      return adminReply(200, { code: "saved" });
    },
    { beforeTwoFactor: true },
  );
}
