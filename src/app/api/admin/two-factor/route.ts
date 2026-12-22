import { z } from "zod";
import { closeOtherSessions } from "@/lib/admin/accounts";
import { alertAdmin } from "@/lib/admin/alerts";
import { recordAudit } from "@/lib/admin/audit";
import { authenticate } from "@/lib/admin/authenticate";
import { maximumPasswordLength } from "@/lib/admin/password";
import { adminReply, adminRoute, readAdminBody, sessionToken } from "@/lib/admin/route";
import { confirmTwoFactor, disableTwoFactor, startTwoFactor } from "@/lib/admin/two-factor";
import { adminEncryptionKey, rateLimitSecret } from "@/lib/env";
import { consumeRateLimit, secondFactorRule } from "@/lib/security/rate-limit";

const passwordField = z.string().min(1).max(maximumPasswordLength);
const startSchema = z.object({ password: passwordField }).strict();
const confirmSchema = z.object({ code: z.string().max(40) }).strict();
const disableSchema = z.object({ password: passwordField, code: z.string().max(40) }).strict();

const statusOf = (failure: string) => (failure === "rate-limited" ? 429 : 403);

export function POST(request: Request) {
  return adminRoute(
    request,
    async ({ db, env, admin }) => {
      const parsed = startSchema.safeParse(await readAdminBody(request));
      if (!parsed.success) return adminReply(400, { code: "invalid" });
      if (admin.twoFactor) return adminReply(409, { code: "already-enabled" });
      const { password } = parsed.data;
      const result = await authenticate({ db, env }, { email: admin.email, password });
      if ("failure" in result) {
        return adminReply(statusOf(result.failure), { code: result.failure });
      }
      const started = await startTwoFactor(db, adminEncryptionKey(env), admin);
      return started ? adminReply(200, started) : adminReply(409, { code: "already-enabled" });
    },
    { beforeTwoFactor: true },
  );
}

export function PUT(request: Request) {
  return adminRoute(
    request,
    async ({ db, env, admin }) => {
      const parsed = confirmSchema.safeParse(await readAdminBody(request));
      if (!parsed.success) return adminReply(400, { code: "invalid" });
      if (!(await consumeRateLimit(db, secondFactorRule, admin.id, rateLimitSecret(env)))) {
        return adminReply(429, { code: "rate-limited" });
      }
      const key = adminEncryptionKey(env);
      const recoveryCodes = await confirmTwoFactor(db, key, admin.id, parsed.data.code);
      if (!recoveryCodes) return adminReply(403, { code: "wrong-code" });
      await closeOtherSessions(db, admin.id, await sessionToken(env));
      await recordAudit(db, admin.id, "two_factor_enabled");
      alertAdmin(env, admin.email, "two-factor-on");
      return adminReply(200, { recoveryCodes });
    },
    { beforeTwoFactor: true },
  );
}

export function DELETE(request: Request) {
  return adminRoute(request, async ({ db, env, admin }) => {
    const parsed = disableSchema.safeParse(await readAdminBody(request));
    if (!parsed.success) return adminReply(400, { code: "invalid" });
    const result = await authenticate({ db, env }, { email: admin.email, ...parsed.data });
    if ("failure" in result) return adminReply(statusOf(result.failure), { code: result.failure });
    await disableTwoFactor(db, admin.id);
    await closeOtherSessions(db, admin.id, await sessionToken(env));
    await recordAudit(db, admin.id, "two_factor_disabled");
    alertAdmin(env, admin.email, "two-factor-off");
    return adminReply(200, { code: "saved" });
  });
}
