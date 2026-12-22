import { closeOtherSessions, listSessions } from "@/lib/admin/accounts";
import { recentAudit, recordAudit } from "@/lib/admin/audit";
import { adminReply, adminRoute, mustEnableTwoFactor, sessionToken } from "@/lib/admin/route";
import { recoveryCodesLeft } from "@/lib/admin/two-factor";

export function GET(request: Request) {
  return adminRoute(
    request,
    async ({ db, env, admin }) => {
      const restricted = mustEnableTwoFactor(env, admin);
      const [sessions, codesLeft, audit] = await Promise.all([
        listSessions(db, admin.id, await sessionToken(env)),
        recoveryCodesLeft(db, admin.id),
        restricted ? [] : recentAudit(db),
      ]);
      return adminReply(200, { twoFactor: admin.twoFactor, codesLeft, sessions, audit });
    },
    { beforeTwoFactor: true },
  );
}

export function DELETE(request: Request) {
  return adminRoute(
    request,
    async ({ db, env, admin }) => {
      const count = await closeOtherSessions(db, admin.id, await sessionToken(env));
      await recordAudit(db, admin.id, "other_sessions_closed", { count });
      return adminReply(200, { count });
    },
    { beforeTwoFactor: true },
  );
}
