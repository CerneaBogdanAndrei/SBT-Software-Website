import type { Database } from "@/db/client";
import { adminEncryptionKey, rateLimitSecret, type Env } from "@/lib/env";
import { errorCode, logger } from "@/lib/logger";
import {
  consumeRateLimit,
  loginAccountRule,
  refundRateLimit,
  secondFactorRule,
} from "@/lib/security/rate-limit";
import { checkPassword, normalizeEmail, type AdminUser } from "./accounts";
import { recordAudit } from "./audit";
import { acceptSecondFactor } from "./two-factor";

export type AuthenticationFailure =
  "rate-limited" | "wrong-credentials" | "code-required" | "wrong-code";

export type Authentication =
  { user: AdminUser; usedRecoveryCode: boolean } | { failure: AuthenticationFailure };

export async function authenticate(
  { db, env }: { db: Database; env: Env },
  credentials: { email: string; password: string; code?: string },
): Promise<Authentication> {
  const secret = rateLimitSecret(env);
  const email = normalizeEmail(credentials.email);
  if (!(await consumeRateLimit(db, loginAccountRule, email, secret))) {
    logger.warn({ event: "admin_account_limited" });
    return { failure: "rate-limited" };
  }
  const { user, correct } = await checkPassword(db, email, credentials.password);
  if (!user || !correct) {
    logger.warn({ event: "admin_login_failed" });
    if (user) {
      recordAudit(db, user.id, "login_failed", { step: "password" }).catch((error: unknown) =>
        logger.error({ event: "audit_failed", code: errorCode(error) }),
      );
    }
    return { failure: "wrong-credentials" };
  }
  await refundRateLimit(db, loginAccountRule, email, secret);
  if (!user.totpEnabledAt) return { user, usedRecoveryCode: false };
  if (!credentials.code) return { failure: "code-required" };
  if (!(await consumeRateLimit(db, secondFactorRule, user.id, secret))) {
    logger.warn({ event: "admin_code_limited" });
    return { failure: "rate-limited" };
  }
  const factor = await acceptSecondFactor(db, adminEncryptionKey(env), user, credentials.code);
  if (!factor) {
    logger.warn({ event: "admin_code_failed" });
    await recordAudit(db, user.id, "login_failed", { step: "code" });
    return { failure: "wrong-code" };
  }
  await refundRateLimit(db, secondFactorRule, user.id, secret);
  if (factor === "recovery") await recordAudit(db, user.id, "recovery_code_used");
  return { user, usedRecoveryCode: factor === "recovery" };
}
