import { z } from "zod";
import { describeDevice, findSession, openSession, signOut } from "@/lib/admin/accounts";
import { alertAdmin } from "@/lib/admin/alerts";
import { recordAudit } from "@/lib/admin/audit";
import { authenticate } from "@/lib/admin/authenticate";
import { maximumPasswordLength } from "@/lib/admin/password";
import {
  adminReply,
  mustEnableTwoFactor,
  publicAdminRoute,
  readAdminBody,
  sessionToken,
  storeSessionToken,
} from "@/lib/admin/route";
import { rateLimitSecret } from "@/lib/env";
import { consumeRateLimit, loginRule } from "@/lib/security/rate-limit";
import { clientAddress } from "@/lib/security/request";

const credentialsSchema = z
  .object({
    email: z.email().max(200),
    password: z.string().min(1).max(maximumPasswordLength),
    code: z.string().max(40).optional(),
  })
  .strict();

export function GET(request: Request) {
  return publicAdminRoute(request, async ({ env, db }) => {
    const admin = await findSession(db, await sessionToken(env));
    return adminReply(200, {
      email: admin?.email ?? null,
      twoFactor: admin?.twoFactor ?? false,
      mustEnableTwoFactor: admin ? mustEnableTwoFactor(env, admin) : false,
    });
  });
}

export function POST(request: Request) {
  return publicAdminRoute(request, async ({ env, db }) => {
    const address = clientAddress(request.headers, env.TRUSTED_PROXY_HOPS);
    if (!(await consumeRateLimit(db, loginRule, address, rateLimitSecret(env)))) {
      return adminReply(429, { code: "rate-limited" });
    }
    const parsed = credentialsSchema.safeParse(await readAdminBody(request));
    if (!parsed.success) return adminReply(401, { code: "wrong-credentials" });
    const result = await authenticate({ db, env }, parsed.data);
    if ("failure" in result) {
      return adminReply(result.failure === "rate-limited" ? 429 : 401, { code: result.failure });
    }
    const { user, usedRecoveryCode } = result;
    await signOut(db, await sessionToken(env));
    const device = describeDevice(request.headers.get("user-agent"));
    await storeSessionToken(env, await openSession(db, user.id, device));
    await recordAudit(db, user.id, "login", { device });
    if (usedRecoveryCode) alertAdmin(env, user.email, "recovery");
    return adminReply(200, { email: user.email });
  });
}

export function DELETE(request: Request) {
  return publicAdminRoute(request, async ({ env, db }) => {
    const token = await sessionToken(env);
    const admin = await findSession(db, token);
    await signOut(db, token);
    await storeSessionToken(env, null);
    if (admin) await recordAudit(db, admin.id, "logout");
    return adminReply(200, { code: "signed-out" });
  });
}
