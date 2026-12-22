import { z } from "zod";
import { findSession, normalizeEmail, signIn, signOut } from "@/lib/admin/accounts";
import { maximumPasswordLength } from "@/lib/admin/password";
import {
  adminReply,
  maxAdminBodyBytes,
  publicAdminRoute,
  sessionToken,
  storeSessionToken,
} from "@/lib/admin/route";
import { rateLimitSecret } from "@/lib/env";
import { logger } from "@/lib/logger";
import { consumeRateLimit, loginAccountRule, loginRule } from "@/lib/security/rate-limit";
import { clientAddress, readJsonBody } from "@/lib/security/request";

const credentialsSchema = z
  .object({ email: z.email().max(200), password: z.string().min(1).max(maximumPasswordLength) })
  .strict();

export function GET(request: Request) {
  return publicAdminRoute(request, async ({ env, db }) => {
    const admin = await findSession(db, await sessionToken(env));
    return adminReply(200, { email: admin?.email ?? null });
  });
}

export function POST(request: Request) {
  return publicAdminRoute(request, async ({ env, db }) => {
    const address = clientAddress(request.headers, env.TRUSTED_PROXY_HOPS);
    const secret = rateLimitSecret(env);
    if (!(await consumeRateLimit(db, loginRule, address, secret))) {
      return adminReply(429, { code: "rate-limited" });
    }
    const parsed = credentialsSchema.safeParse(await readJsonBody(request, maxAdminBodyBytes));
    if (!parsed.success) return adminReply(401, { code: "wrong-credentials" });
    const { email, password } = parsed.data;
    if (!(await consumeRateLimit(db, loginAccountRule, normalizeEmail(email), secret))) {
      return adminReply(429, { code: "rate-limited" });
    }
    const session = await signIn(db, email, password);
    if (!session) {
      logger.warn({ event: "admin_login_failed" });
      return adminReply(401, { code: "wrong-credentials" });
    }
    await storeSessionToken(env, session.token);
    return adminReply(200, { email: session.admin.email });
  });
}

export function DELETE(request: Request) {
  return publicAdminRoute(request, async ({ env, db }) => {
    await signOut(db, await sessionToken(env));
    await storeSessionToken(env, null);
    return adminReply(200, { code: "signed-out" });
  });
}
